import Link from 'next/link';
import { ArrowRight, CloudDownload } from 'lucide-react';
import { withBasePath } from '@/lib/base-path';

const CONDA_INSTALL = `# 1. Extract the standalone archive
tar -xvzf RSLpred-2.0.tar.gz
cd RSLpred-2.0

# 2. Create and activate the Conda environment
conda env create -f environment.yml
conda activate RSLpred2

# 3. Install RSLpred-2.0
pip3 install .`;

const PIP_INSTALL = `tar -xvzf RSLpred-2.0.tar.gz
cd RSLpred-2.0
pip3 install .`;

const CLI_EXAMPLE = `python RSLpred2.py -i ./example/test.fasta -o output_dir -l level4 -m fast`;

const CLI_FLAGS = [
  ['-i', 'Path to input amino-acid FASTA file (nucleotide sequences are not supported).'],
  ['-o', 'Target output directory where Level I–IV tab-delimited reports are written.'],
  ['-l', 'Highest prediction tier: level1, level2, level3, or level4.'],
  ['-m', 'Descriptor & model strategy: fast (400-D DPCP) or sensitive (8,000-D TPC).'],
];

export default function DownloadPage() {
  return (
    <div className="space-y-12 pb-12">
      {/* Compact Release Title Bar */}
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--line-strong)] pb-5 lg:flex-row lg:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[1.65rem]">
            Standalone CLI Package (<code>RSLpred-2.0.tar.gz</code>)
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Standalone command-line distribution for local rice cultivar and pan-proteome batch
            analysis
          </p>
        </div>

        <a
          href={withBasePath('/download/RSLpred-2.0.tar.gz')}
          download
          className="btn-primary shrink-0"
        >
          <CloudDownload className="h-4 w-4" aria-hidden="true" />
          <span>Download RSLpred-2.0.tar.gz</span>
        </a>
      </header>

      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-10">
          <section aria-labelledby="rsl-conda-heading" className="space-y-3">
            <div>
              <p className="sci-kicker">01 · Recommended Setup</p>
              <h2 id="rsl-conda-heading" className="mt-1 text-xl font-bold text-[var(--ink)]">
                Installation with Conda
              </h2>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-[var(--line-strong)] bg-white p-4 font-mono text-[13.5px] leading-6 text-[var(--ink)]">
              <code>{CONDA_INSTALL}</code>
            </pre>
          </section>

          <section aria-labelledby="rsl-pip-heading" className="space-y-3">
            <div>
              <p className="sci-kicker">02 · Existing Python 3 Environment</p>
              <h2 id="rsl-pip-heading" className="mt-1 text-xl font-bold text-[var(--ink)]">
                Direct installation with pip
              </h2>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Use only when compatible Python 3 and TensorFlow / TFLite dependencies are already
                present.
              </p>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-[var(--line-strong)] bg-white p-4 font-mono text-[13.5px] leading-6 text-[var(--ink)]">
              <code>{PIP_INSTALL}</code>
            </pre>
          </section>

          <section aria-labelledby="rsl-cli-heading" className="space-y-4">
            <div>
              <p className="sci-kicker">03 · Command-Line Execution</p>
              <h2 id="rsl-cli-heading" className="mt-1 text-xl font-bold text-[var(--ink)]">
                Batch execution syntax &amp; parameters
              </h2>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-[var(--line-strong)] bg-white p-4 font-mono text-[13.5px] font-semibold leading-6 text-[var(--accent)]">
              <code>{CLI_EXAMPLE}</code>
            </pre>

            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th className="w-28">Flag</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {CLI_FLAGS.map(([flag, desc]) => (
                    <tr key={flag}>
                      <td className="font-mono font-bold text-[var(--accent)]">{flag}</td>
                      <td>{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside className="space-y-6 border-t border-[var(--line-strong)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
          <div className="space-y-2.5">
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-[var(--cobalt)]">
              Generated Output Tables
            </h2>
            <ul className="space-y-2 font-mono text-xs text-[var(--ink-secondary)]">
              <li>RSLpred2_single_vs_dual_localizations.txt</li>
              <li>RSLpred2_single_class_localizations.txt</li>
              <li>RSLpred2_dual_class_localizations.txt</li>
              <li>RSLpred2_membrane_classification.txt</li>
            </ul>
          </div>

          <div className="space-y-1.5 border-t border-[var(--line)] pt-5 text-sm">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              Laboratory Contact
            </h2>
            <p className="text-[var(--muted)]">
              Kaundal Bioinformatics Laboratory, Utah State University
            </p>
            <a
              href="mailto:naveen.duhan@usu.edu"
              className="block font-semibold text-[var(--accent)] hover:underline"
            >
              naveen.duhan@usu.edu
            </a>
            <a
              href="mailto:rkaundal@usu.edu"
              className="block font-semibold text-[var(--accent)] hover:underline"
            >
              rkaundal@usu.edu
            </a>
          </div>

          <div className="border-t border-[var(--line)] pt-5">
            <Link
              href="/help"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--cobalt)] hover:underline"
            >
              <span>Read Web-Server Guide</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
