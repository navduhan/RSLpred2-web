import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const TOPICS = [
  ['input', '01', 'Accepted Input Routes'],
  ['hierarchy', '02', 'Rice Four-Level Hierarchy'],
  ['strategy', '03', 'Fast vs. Sensitive Descriptors'],
  ['bookmarks', '04', 'Private Job Links'],
  ['troubleshooting', '05', 'Common Validation Errors'],
  ['quotas', '06', 'Quotas & Retention'],
];

const TROUBLESHOOTING = [
  [
    '“FASTA input must begin with a > header.”',
    'Prepend a header line (e.g. >protein_1) before every amino-acid sequence. Sequence residues cannot appear above the first > line.',
  ],
  [
    '“FASTA contains invalid amino-acid characters.”',
    'Remove digits, alignment gaps (-), spaces inside headers/lines, or nucleotide-specific formatting. Standard amino-acid letters plus B, X, Z, J, U, O, and * are accepted.',
  ],
  [
    'Remote accession could not be retrieved.',
    'Verify that the identifier matches the selected database (UniProtKB vs. NCBI Protein) or paste the amino-acid FASTA directly.',
  ],
  [
    'Private results link no longer opens.',
    'Ensure the complete URL—including the #job=...&token=... fragment—was copied. Results expire automatically after 30 days.',
  ],
];

export default function HelpPage() {
  return (
    <div className="space-y-10 pb-12">
      {/* Compact Documentation Header Bar */}
      <header className="flex flex-col justify-between gap-4 border-b border-[var(--line-strong)] pb-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[1.65rem]">
            RSLpred-2.0 User Guide &amp; Server Quotas
          </h1>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Protocol for preparing <em>Oryza sativa</em> FASTA sequences, choosing localization
            tiers, and managing private 30-day job links
          </p>
        </div>
        <Link href="/prediction" className="btn-primary shrink-0">
          <span>Open Prediction Workspace</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </header>

      <div className="grid gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-14">
        <aside className="self-start lg:sticky lg:top-24">
          <p className="border-b border-[var(--line-strong)] pb-2.5 font-mono text-xs font-bold uppercase tracking-wider text-[var(--accent)]">
            Guide Index
          </p>
          <nav aria-label="Help sections" className="divide-y divide-[var(--line)]">
            {TOPICS.map(([id, num, label]) => (
              <a
                key={id}
                href={`#${id}`}
                className="flex items-baseline gap-3 py-3 text-sm font-semibold text-[var(--ink-secondary)] hover:text-[var(--accent)]"
              >
                <span className="font-mono text-xs text-[var(--muted)]">{num}</span>
                <span>{label}</span>
              </a>
            ))}
          </nav>
        </aside>

        <article className="min-w-0 space-y-12">
          <section id="input" className="scroll-mt-24 space-y-3">
            <p className="sci-kicker">01 · Accepted Input Routes</p>
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              FASTA paste, file upload, and UniProt/NCBI accessions
            </h2>
            <p className="text-[15.5px] leading-7 text-[var(--ink-secondary)]">
              RSLpred-2.0 validates and processes amino-acid sequences from three input channels:
              pasted multi-FASTA text, uploaded sequence or identifier files (<code>.fasta</code>,{' '}
              <code>.fa</code>, <code>.txt</code>, <code>.csv</code>, <code>.tsv</code>), or direct
              accession retrieval from <strong>UniProtKB</strong> and <strong>NCBI Protein</strong>{' '}
              (up to 50 accessions per fetch). Nucleotide sequences are not supported.
            </p>
          </section>

          <section id="hierarchy" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-8">
            <p className="sci-kicker">02 · Rice Four-Level Hierarchy</p>
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              Cumulative execution across single, dual, and membrane tiers
            </h2>
            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th className="w-28">Tier</th>
                    <th className="w-48">Task</th>
                    <th>Supported Oryza sativa Classes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-mono font-bold text-[var(--accent)]">Level I</td>
                    <td className="font-semibold text-[var(--ink)]">Single vs. Dual</td>
                    <td>Routes each rice protein to single-compartment or dual-compartment targeting.</td>
                  </tr>
                  <tr>
                    <td className="font-mono font-bold text-[var(--accent)]">Level II</td>
                    <td className="font-semibold text-[var(--ink)]">10 Single Classes</td>
                    <td>
                      Plastid, Mitochondria, Cytoplasm, Endoplasmic Reticulum, Golgi, Membrane,
                      Peroxisome, Vacuole, Secreted, and Cell Wall / Cell.
                    </td>
                  </tr>
                  <tr>
                    <td className="font-mono font-bold text-[var(--accent)]">Level III</td>
                    <td className="font-semibold text-[var(--ink)]">6 Dual Pairs</td>
                    <td>
                      Plastid &amp; Mitochondria, Nucleus &amp; Cytoplasm, Cytoplasm &amp; Membrane,
                      ER &amp; Membrane, Golgi &amp; Membrane, and Membrane &amp; Mitochondria.
                    </td>
                  </tr>
                  <tr>
                    <td className="font-mono font-bold text-[var(--accent)]">Level IV</td>
                    <td className="font-semibold text-[var(--ink)]">Membrane Topology</td>
                    <td>
                      Classifies predicted membrane proteins into Single-Pass or Multi-Pass
                      transmembrane topology.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section id="strategy" className="scroll-mt-24 space-y-3 border-t border-[var(--line)] pt-8">
            <p className="sci-kicker">03 · Fast vs. Sensitive Descriptors</p>
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              DPCP (400-D) vs. TPC (8,000-D) representations
            </h2>
            <p className="text-[15.5px] leading-7 text-[var(--ink-secondary)]">
              Choose <strong>Fast</strong> (dipeptide amino-acid composition, 400 features) for
              short turnaround on multi-hundred or multi-thousand protein batches. Choose{' '}
              <strong>Sensitive</strong> (tripeptide amino-acid composition, 8,000 features) when
              evaluating smaller candidate gene families where maximum classification sensitivity is
              desired.
            </p>
          </section>

          <section id="bookmarks" className="scroll-mt-24 space-y-3 border-t border-[var(--line)] pt-8">
            <p className="sci-kicker">04 · Private Job Links</p>
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              Capability-protected URLs &amp; 30-day retention
            </h2>
            <p className="text-[15.5px] leading-7 text-[var(--ink-secondary)]">
              Every submitted analysis generates an unguessable token placed in the URL hash
              fragment (<code>#job=...&amp;token=...</code>). Bookmark or copy this URL to monitor a
              running job or revisit completed output tables within 30 days without requiring a user
              account.
            </p>
          </section>

          <section id="troubleshooting" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-8">
            <p className="sci-kicker">05 · Common Validation Errors</p>
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              Diagnosing input &amp; retrieval issues
            </h2>
            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th className="w-64">Condition / Message</th>
                    <th>Resolution</th>
                  </tr>
                </thead>
                <tbody>
                  {TROUBLESHOOTING.map(([issue, fix]) => (
                    <tr key={issue}>
                      <td className="font-semibold text-[var(--ink)]">{issue}</td>
                      <td>{fix}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section id="quotas" className="scroll-mt-24 space-y-4 border-t border-[var(--line)] pt-8">
            <p className="sci-kicker">06 · Quotas &amp; Retention</p>
            <h2 className="text-2xl font-bold text-[var(--ink)]">
              Default server boundaries
            </h2>
            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th>Constraint</th>
                    <th>Default Limit</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="font-semibold text-[var(--ink)]">Sequences per job</td>
                    <td className="font-mono">10,000</td>
                    <td>Use the CLI package for cultivar-wide local batch runs.</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-[var(--ink)]">Sequence length</td>
                    <td className="font-mono">20,000 residues</td>
                    <td>Maximum length of any individual FASTA record.</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-[var(--ink)]">Combined residues</td>
                    <td className="font-mono">1,000,000 residues</td>
                    <td>Maximum total residues per 1 MB submission payload.</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-[var(--ink)]">Accession batch fetch</td>
                    <td className="font-mono">50 IDs</td>
                    <td>Per live UniProtKB or NCBI Protein lookup.</td>
                  </tr>
                  <tr>
                    <td className="font-semibold text-[var(--ink)]">Private result retention</td>
                    <td className="font-mono">30 days</td>
                    <td>Export TSV tables locally for permanent archival.</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>
        </article>
      </div>
    </div>
  );
}
