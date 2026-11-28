import Link from 'next/link';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { CopyRslBibtexButton, RslpredTopPipelineSVG } from '@/components/RslpredVisuals';

const SINGLE_CLASSES = [
  ['Plastid', 'Chloroplast stroma, thylakoid lumen, and grain amyloplast enzymes'],
  ['Mitochondria', 'Respiratory chain complexes and tricarboxylic acid cycle enzymes'],
  ['Cytoplasm', 'Soluble cytosolic metabolic enzymes and kinase cascades'],
  ['Endoplasmic Reticulum', 'Cotranslational folding chaperones and lipid assembly'],
  ['Golgi Apparatus', 'Cell-wall hemicellulose glycosyltransferases and sorting factors'],
  ['Membrane', 'Plasma-membrane & endomembrane channels, RLKs, and transporters'],
  ['Peroxisome', 'Photorespiratory glycolate oxidase and catalase matrix proteins'],
  ['Vacuole', 'Seed protein storage vacuoles (PSVs) and tonoplast solutes'],
  ['Secreted', 'Extracellular defense factors and seed allergenic proteins'],
  ['Cell Wall / Cell', 'Structural cell-wall remodeling enzymes and apoplastic matrix'],
];

const DUAL_AND_MEMBRANE = [
  ['Level III · Dual', 'Plastid & Mitochondria', 'Ambipresequence organellar tRNA & metabolic enzymes'],
  ['Level III · Dual', 'Nucleus & Cytoplasm', 'Nucleocytoplasmic transcription factors & kinases'],
  ['Level III · Dual', 'Cytoplasm & Membrane', 'Reversible lipid-anchored signaling proteins'],
  ['Level III · Dual', 'ER & Membrane', 'Endomembrane–plasma membrane trafficking proteins'],
  ['Level III · Dual', 'Golgi & Membrane', 'Secretory vesicle & plasma-membrane proteins'],
  ['Level III · Dual', 'Membrane & Mitochondria', 'Outer/inner mitochondrial membrane complexes'],
  ['Level IV · Topology', 'Single-Pass Membrane', 'Bitopic receptor kinases & Type II transferases'],
  ['Level IV · Topology', 'Multi-Pass Membrane', 'Polytopic transporters & photosystem cores (PSBA)'],
];

export default function Home() {
  return (
    <div className="space-y-9 pb-10">
      {/* Single-Line Workbench Title & Primary Action Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--line-strong)] pb-4 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--ink)] sm:text-[1.65rem]">
            RSLpred-2.0:{' '}
            <span className="font-semibold text-[var(--ink-secondary)]">
              <em>Oryza sativa</em> Subcellular Localization
            </span>
          </h1>
          <p className="mt-1 text-[15px] text-[var(--ink-secondary)]">
            Rice proteome subcellular localization &amp; membrane topology server · Published in{' '}
            <em>Rice</em> (2025) 18:58
          </p>
        </div>

        <div className="shrink-0">
          <Link href="/prediction" className="btn-primary">
            <span>Predict Rice Sequences</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {/* TOP OF PAGE: Full-Width Rounded Pipeline Architecture & Interactive 4-Level Schematic */}
      <section aria-label="RSLpred-2.0 pipeline architecture">
        <RslpredTopPipelineSVG />
      </section>

      {/* BELOW PIPELINE: Asymmetric Two-Column Scientific Datasheet + Classification Reference */}
      <div className="grid gap-8 lg:grid-cols-[350px_minmax(0,1fr)] lg:items-start">
        {/* Left Rounded Technical Datasheet & Citation Rail */}
        <aside className="space-y-5 lg:sticky lg:top-20">
          <div className="rounded-xl border border-[var(--line-strong)] bg-white p-5">
            <h2 className="sci-kicker">Model Datasheet</h2>
            <dl className="mt-3 divide-y divide-[var(--line)] text-[14.5px]">
              {[
                ['Target Organism', 'Oryza sativa'],
                ['Classifier Core', '2D-CNN (Conv2D + Pool2D)'],
                ['Fast Descriptor', '20 × 20 DPCP (400)'],
                ['Sensitive Descriptor', '2D Reshaped TPC (8,000)'],
                ['Trained Checkpoints', '8 TFLite Models (4 × 2)'],
                ['Single Destinations', '10 Rice Compartments'],
                ['Dual Destinations', '6 Co-Localization Pairs'],
                ['Membrane Topology', 'Single- vs. Multi-Pass'],
                ['Web Batch Limit', '10,000 FASTA records'],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 py-2.5">
                  <dt className="font-medium text-[var(--ink-secondary)]">{k}</dt>
                  <dd className="text-right font-bold text-[var(--ink)]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="space-y-3 rounded-xl border border-[var(--line-strong)] bg-white p-5">
            <h2 className="sci-kicker">Primary Reference</h2>
            <cite className="block not-italic text-[14.5px] leading-6 text-[var(--ink)]">
              Duhan, N., &amp; Kaundal, R. (2025). RSLpred2: An Integrated Web Server for the
              Annotation of Rice Proteome Subcellular Localization Using Deep Learning.{' '}
              <em>Rice</em>, 18, 58.
            </cite>
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <a
                href="https://doi.org/10.1186/s12284-025-00767-7"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[14.5px] font-bold text-[var(--accent)] hover:underline"
              >
                <span>DOI: 10.1186/s12284-025-00767-7</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="pt-1">
              <CopyRslBibtexButton />
            </div>
          </div>
        </aside>

        {/* Right Main Column: Monocot Rationale & Rounded Classification Tables */}
        <div className="min-w-0 space-y-8">
          <section
            aria-labelledby="rationale-heading"
            className="space-y-3 rounded-xl border border-[var(--line-strong)] bg-white p-6"
          >
            <h2 id="rationale-heading" className="text-xl font-bold text-[var(--ink)]">
              Species-specific modeling for rice functional genomics
            </h2>
            <p className="text-base leading-7 text-[var(--ink)]">
              Cereal proteomes exhibit GC-rich coding bias and distinctive N-terminal chloroplast
              and amyloplast transit peptides that diverge substantially from dicot and non-plant
              reference sets. RSLpred-2.0 transforms each <em>Oryza sativa</em> protein sequence
              into a two-dimensional dipeptide (<code>20 × 20</code> DPCP) or tripeptide (
              <code>8,000</code>-element reshaped 2D TPC) array, enabling spatial{' '}
              <code>Conv2D</code> filters and <code>MaxPooling2D</code> layers to capture coupled
              residue-pair neighborhoods across four linked classification tiers.
            </p>
          </section>

          <section aria-labelledby="single-table-heading" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
              <h3 id="single-table-heading" className="text-lg font-bold text-[var(--ink)]">
                Table 1 · Level II Single-Organelle Destinations (10 Classes)
              </h3>
              <span className="font-mono text-sm font-semibold text-[var(--ink-secondary)]">
                Checkpoint: single_all_class
              </span>
            </div>
            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th className="w-56">Rice Compartment</th>
                    <th>Subcellular Role &amp; Representative Proteome Context</th>
                  </tr>
                </thead>
                <tbody>
                  {SINGLE_CLASSES.map(([comp, role]) => (
                    <tr key={comp}>
                      <td className="font-bold text-[var(--ink)]">{comp}</td>
                      <td>{role}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="dual-table-heading" className="space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-1">
              <h3 id="dual-table-heading" className="text-lg font-bold text-[var(--ink)]">
                Table 2 · Level III Dual-Localization Pairs (6) &amp; Level IV Membrane Pass (2)
              </h3>
              <span className="font-mono text-sm font-semibold text-[var(--ink-secondary)]">
                Checkpoints: dual_all_class · membrane_pass
              </span>
            </div>
            <div className="sci-table-wrap">
              <table className="sci-table">
                <thead>
                  <tr>
                    <th className="w-40">Hierarchy Tier</th>
                    <th className="w-52">Classification Label</th>
                    <th>Biological Scope</th>
                  </tr>
                </thead>
                <tbody>
                  {DUAL_AND_MEMBRANE.map(([tier, label, desc]) => (
                    <tr key={label}>
                      <td className="font-mono text-sm font-bold text-[var(--harvest)]">{tier}</td>
                      <td className="font-bold text-[var(--ink)]">{label}</td>
                      <td>{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
