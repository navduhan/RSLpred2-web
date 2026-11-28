'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export function RslpredLogoMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
      <rect x="2" y="2" width="36" height="36" rx="8" fill="#13331d" stroke="#f5c451" strokeWidth="1.5" />
      <path
        d="M11 31 C11 22, 14 16, 19 12"
        stroke="#86efac"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M13 31 C15 21, 20 14, 29 8.5"
        stroke="#f5c451"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
      <ellipse cx="19" cy="17" rx="3.8" ry="1.8" transform="rotate(-38 19 17)" fill="#f5c451" />
      <ellipse cx="25" cy="12" rx="3.6" ry="1.7" transform="rotate(-25 25 12)" fill="#fde68a" />
      <ellipse cx="24.5" cy="19.5" rx="3.8" ry="1.8" transform="rotate(-12 24.5 19.5)" fill="#f5c451" />
      <ellipse cx="20.5" cy="25" rx="3.6" ry="1.7" transform="rotate(-15 20.5 25)" fill="#dcfce7" />
    </svg>
  );
}

type TierDetail = {
  id: 'level1' | 'level2' | 'level3' | 'level4';
  code: string;
  title: string;
  checkpoint: string;
  summary: string;
  classes: string[];
  markerNote: string;
};

const TIER_DETAILS: TierDetail[] = [
  {
    id: 'level1',
    code: 'Level I',
    title: 'Single vs. Dual Localization Router',
    checkpoint: 'Checkpoint: single_vs_dual',
    summary:
      'Primary binary classifier routing each Oryza sativa protein into single-compartment restriction versus dual-compartment co-localization.',
    classes: ['Single-Organelle Localization', 'Dual-Organelle Co-Localization'],
    markerNote: 'Evaluates all submitted sequences before downstream compartment assignment.',
  },
  {
    id: 'level2',
    code: 'Level II',
    title: '10 Single-Organelle Rice Destinations',
    checkpoint: 'Checkpoint: single_all_class',
    summary:
      'Resolves single-localized rice proteins across ten curated cellular compartments spanning photosynthetic plastids, grain storage vacuoles, and the secretory pathway.',
    classes: [
      'Plastid',
      'Mitochondria',
      'Cytoplasm',
      'Endoplasmic Reticulum',
      'Golgi',
      'Membrane',
      'Peroxisome',
      'Vacuole',
      'Secreted',
      'Cell Wall / Cell',
    ],
    markerNote: 'Examples: RBL_ORYSA (P0C510) → Plastid; RAG1_ORYSJ (Q01883) → Secreted.',
  },
  {
    id: 'level3',
    code: 'Level III',
    title: '6 Dual-Localization Organelle Pairs',
    checkpoint: 'Checkpoint: dual_all_class',
    summary:
      'Classifies rice proteins carrying ambipresequences or reversible trafficking signals that partition across two distinct organelles.',
    classes: [
      'Plastid & Mitochondria',
      'Nucleus & Cytoplasm',
      'Cytoplasm & Membrane',
      'ER & Membrane',
      'Golgi & Membrane',
      'Membrane & Mitochondria',
    ],
    markerNote: 'Captures nucleocytoplasmic regulators and dual-targeted organellar enzymes.',
  },
  {
    id: 'level4',
    code: 'Level IV',
    title: 'Transmembrane Pass Topology',
    checkpoint: 'Checkpoint: membrane_pass',
    summary:
      'Sub-classifies predicted rice membrane proteins into single-pass bitopic receptors versus multi-pass polytopic channels, transporters, and photosystem reaction centers.',
    classes: ['Single-Pass Transmembrane (1 TM)', 'Multi-Pass Transmembrane (≥ 2 TM)'],
    markerNote: 'Example: PSBA_ORYSA (P0C432, Photosystem II D1 core) → Multi-Pass Membrane.',
  },
];

export function RslpredTopPipelineSVG() {
  const [selectedTier, setSelectedTier] = useState<TierDetail['id']>('level2');
  const active = TIER_DETAILS.find((t) => t.id === selectedTier) ?? TIER_DETAILS[1];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-white shadow-[0_2px_12px_rgba(17,28,20,0.05)]">
      {/* Diagram Header Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line-strong)] bg-[var(--surface-subtle)] px-5 py-3">
        <span className="sci-kicker">
          RSLpred-2.0 Pipeline Architecture &amp; Interactive Hierarchy
        </span>
        <span className="text-sm font-semibold text-[var(--ink-secondary)]">
          Click Level I–IV in Stage 03 to inspect rice compartments
        </span>
      </div>

      <div className="p-3 sm:p-5">
        <svg
          viewBox="0 0 1080 332"
          role="img"
          aria-label="RSLpred-2.0 pipeline architecture from Oryza sativa protein sequence and 2D compositional feature matrices through 2D-CNN spatial convolution and four-level hierarchical localization"
          className="h-auto w-full"
        >
          {/* Stage Headers — Larger, High-Contrast Fonts */}
          <g fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace" fontSize="11" fontWeight="700" letterSpacing="0.06em">
            <text x="12" y="18" fill="#255c34">01 · RICE SEQUENCE &amp; ENCODING</text>
            <text x="292" y="18" fill="#1d5166">02 · 2D-CNN ARCHITECTURE</text>
            <text x="588" y="18" fill="#255c34">03 · FOUR-LEVEL HIERARCHY</text>
            <text x="874" y="18" fill="#925004">04 · OUTPUT REPORT</text>
          </g>
          <line x1="12" y1="27" x2="1068" y2="27" stroke="#111c14" strokeWidth="1.6" />

          {/* Vertical Dividers */}
          <line x1="276" y1="36" x2="276" y2="322" stroke="#d4e1d6" strokeWidth="1.2" />
          <line x1="572" y1="36" x2="572" y2="322" stroke="#d4e1d6" strokeWidth="1.2" />
          <line x1="860" y1="36" x2="860" y2="322" stroke="#d4e1d6" strokeWidth="1.2" />

          {/* ==================== STAGE 01: SEQUENCE -> 2D MATRIX ==================== */}
          <g transform="translate(12, 42)">
            <rect x="0" y="0" width="248" height="72" rx="7" fill="#f7faf7" stroke="#aebfb0" strokeWidth="1.3" />
            <text x="10" y="21" fontSize="10.5" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#255c34">
              &gt;sp|P0C510|RBL_ORYSA
            </text>
            <text x="10" y="39" fontSize="10.5" fontFamily="ui-monospace, Menlo, monospace" fontWeight="600" fill="#111c14">
              MSPQTETKASVGFKAGVKDYKLT...
            </text>
            <text x="10" y="57" fontSize="10" fontWeight="600" fill="#1e2e22">
              FASTA · UniProtKB · NCBI
            </text>

            <line x1="124" y1="72" x2="124" y2="92" stroke="#255c34" strokeWidth="1.7" />
            <polygon points="124,96 120,89 128,89" fill="#255c34" />

            {/* Dual 2D Feature Tensors */}
            <rect x="0" y="100" width="118" height="170" rx="7" fill="#ffffff" stroke="#aebfb0" strokeWidth="1.3" />
            <text x="10" y="120" fontSize="11" fontWeight="700" fill="#111c14">
              Fast · DPCP
            </text>
            <text x="10" y="135" fontSize="9.5" fontFamily="ui-monospace, Menlo, monospace" fill="#1d5166" fontWeight="700">
              20×20 Matrix
            </text>
            <g transform="translate(26, 146)">
              <rect x="0" y="0" width="64" height="64" rx="4" fill="#ebf3f7" stroke="#1d5166" strokeWidth="1.2" />
              {[16, 32, 48].map((p) => (
                <g key={p}>
                  <line x1={p} y1="0" x2={p} y2="64" stroke="#b8d2df" strokeWidth="0.9" />
                  <line x1="0" y1={p} x2="64" y2={p} stroke="#b8d2df" strokeWidth="0.9" />
                </g>
              ))}
              <rect x="16" y="16" width="16" height="16" fill="#1d5166" opacity="0.8" />
              <rect x="32" y="32" width="16" height="16" fill="#255c34" opacity="0.65" />
              <rect x="0" y="48" width="16" height="16" fill="#1d5166" opacity="0.55" />
              <text x="32" y="84" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1e2e22">
                400 Features
              </text>
            </g>

            <rect x="128" y="100" width="120" height="170" rx="7" fill="#eaf4ec" stroke="#255c34" strokeWidth="1.4" />
            <text x="138" y="120" fontSize="11" fontWeight="700" fill="#111c14">
              Sensitive · TPC
            </text>
            <text x="138" y="135" fontSize="9.5" fontFamily="ui-monospace, Menlo, monospace" fill="#255c34" fontWeight="700">
              2D Tensor
            </text>
            <g transform="translate(152, 144)">
              <rect x="10" y="0" width="58" height="58" rx="4" fill="#ffffff" stroke="#255c34" strokeWidth="1" />
              <rect x="5" y="5" width="58" height="58" rx="4" fill="#fef7e6" stroke="#925004" strokeWidth="1" />
              <rect x="0" y="10" width="58" height="58" rx="4" fill="#ffffff" stroke="#255c34" strokeWidth="1.3" />
              {[14.5, 29, 43.5].map((p) => (
                <g key={p}>
                  <line x1={p} y1="10" x2={p} y2="68" stroke="#bdd8c2" strokeWidth="0.9" />
                  <line x1="0" y1={10 + p} x2="58" y2={10 + p} stroke="#bdd8c2" strokeWidth="0.9" />
                </g>
              ))}
              <rect x="14.5" y="24.5" width="14.5" height="14.5" rx="2" fill="#255c34" />
              <text x="34" y="86" textAnchor="middle" fontSize="9.5" fontWeight="600" fill="#1e2e22">
                8,000 Features
              </text>
            </g>
          </g>

          {/* Arrow Stage 01 -> Stage 02 */}
          <line x1="262" y1="180" x2="286" y2="180" stroke="#255c34" strokeWidth="1.8" />
          <polygon points="290,180 283,176 283,184" fill="#255c34" />

          {/* ==================== STAGE 02: 2D-CNN ARCHITECTURE ==================== */}
          <g transform="translate(292, 42)">
            <rect x="0" y="0" width="264" height="270" rx="8" fill="#f7faf7" stroke="#aebfb0" strokeWidth="1.3" />
            <text x="12" y="22" fontSize="12" fontWeight="700" fill="#111c14">
              2D Convolutional Network
            </text>
            <text x="12" y="39" fontSize="10" fontWeight="500" fill="#1e2e22">
              Spatial filters over peptide matrices
            </text>

            {/* 2D Input + Sliding k×k Kernel */}
            <g transform="translate(14, 66)">
              <rect x="0" y="6" width="50" height="50" rx="4" fill="#ffffff" stroke="#1d5166" strokeWidth="1.4" />
              {[12.5, 25, 37.5].map((p) => (
                <g key={p}>
                  <line x1={p} y1="6" x2={p} y2="56" stroke="#cde0e8" strokeWidth="0.9" />
                  <line x1="0" y1={6 + p} x2="50" y2={6 + p} stroke="#cde0e8" strokeWidth="0.9" />
                </g>
              ))}
              <rect x="12.5" y="18.5" width="25" height="25" rx="3" fill="#255c34" fillOpacity="0.24" stroke="#255c34" strokeWidth="1.7" />
              <text x="25" y="76" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#111c14">
                Input 2D
              </text>
              <text x="25" y="90" textAnchor="middle" fontSize="9" fontFamily="ui-monospace, Menlo, monospace" fontWeight="600" fill="#1e2e22">
                k×k patch
              </text>
            </g>

            <line x1="52" y1="85" x2="82" y2="78" stroke="#255c34" strokeWidth="1.1" strokeDasharray="2 2" />
            <line x1="52" y1="109" x2="82" y2="96" stroke="#255c34" strokeWidth="1.1" strokeDasharray="2 2" />

            {/* Conv2D Feature Map Stack */}
            <g transform="translate(80, 58)">
              <rect x="10" y="0" width="42" height="42" rx="4" fill="#ebf3f7" stroke="#1d5166" strokeWidth="1.2" />
              <rect x="5" y="6" width="42" height="42" rx="4" fill="#fef7e6" stroke="#925004" strokeWidth="1.2" />
              <rect x="0" y="12" width="42" height="42" rx="4" fill="#eaf4ec" stroke="#255c34" strokeWidth="1.5" />
              <rect x="8" y="20" width="12" height="12" rx="2" fill="#255c34" />
              <text x="24" y="84" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#255c34">
                Conv2D
              </text>
              <text x="24" y="98" textAnchor="middle" fontSize="9" fontWeight="600" fill="#1e2e22">
                + ReLU
              </text>
            </g>

            <line x1="136" y1="92" x2="149" y2="92" stroke="#111c14" strokeWidth="1.3" />
            <polygon points="152,92 147,89 147,95" fill="#111c14" />

            {/* MaxPool2D Stack */}
            <g transform="translate(155, 68)">
              <rect x="6" y="0" width="28" height="28" rx="4" fill="#eef4ee" stroke="#1d5166" strokeWidth="1.2" />
              <rect x="0" y="6" width="28" height="28" rx="4" fill="#ebf3f7" stroke="#1d5166" strokeWidth="1.5" />
              <text x="16" y="74" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#1d5166">
                Pool2D
              </text>
              <text x="16" y="88" textAnchor="middle" fontSize="9" fontWeight="600" fill="#1e2e22">
                Dropout
              </text>
            </g>

            <line x1="193" y1="92" x2="205" y2="92" stroke="#111c14" strokeWidth="1.3" />
            <polygon points="208,92 203,89 203,95" fill="#111c14" />

            {/* Flatten + Dense + Softmax */}
            <g transform="translate(211, 54)">
              {[10, 28, 46, 64, 82].map((y1) =>
                [22, 46, 70].map((y2) => (
                  <line key={`${y1}-${y2}`} x1="6" y1={y1} x2="36" y2={y2} stroke="#aebfb0" strokeWidth="1" />
                )),
              )}
              {[10, 28, 46, 64, 82].map((y) => (
                <circle key={y} cx="6" cy={y} r="4" fill="#ffffff" stroke="#1d5166" strokeWidth="1.4" />
              ))}
              {[22, 46, 70].map((y, idx) => (
                <circle
                  key={y}
                  cx="36"
                  cy={y}
                  r="4.8"
                  fill={idx === 0 ? '#255c34' : '#fef7e6'}
                  stroke={idx === 0 ? '#255c34' : '#925004'}
                  strokeWidth="1.4"
                />
              ))}
              <text x="21" y="102" textAnchor="middle" fontSize="9.8" fontWeight="700" fill="#111c14">
                Dense
              </text>
              <text x="21" y="116" textAnchor="middle" fontSize="9" fontWeight="600" fill="#1e2e22">
                Softmax
              </text>
            </g>

            <line x1="12" y1="186" x2="252" y2="186" stroke="#d4e1d6" strokeWidth="1.1" />
            <text x="12" y="206" fontSize="9.8" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#1d5166">
              Conv2D → ReLU → MaxPool2D
            </text>
            <text x="12" y="223" fontSize="9.8" fontFamily="ui-monospace, Menlo, monospace" fontWeight="600" fill="#111c14">
              → Flatten → Dense → Softmax
            </text>
            <rect x="12" y="234" width="240" height="25" rx="5" fill="#eaf4ec" />
            <text x="20" y="251" fontSize="10" fontWeight="700" fill="#255c34">
              8 Trained Rice Checkpoints (TFLite)
            </text>
          </g>

          {/* Arrow Stage 02 -> Stage 03 */}
          <line x1="556" y1="180" x2="582" y2="180" stroke="#255c34" strokeWidth="1.8" />
          <polygon points="586,180 579,176 579,184" fill="#255c34" />

          {/* ==================== STAGE 03: INTERACTIVE 4-TIER RICE HIERARCHY ==================== */}
          <g transform="translate(588, 42)">
            {/* Level I */}
            <g onClick={() => setSelectedTier('level1')} className="cursor-pointer">
              <rect
                x="18"
                y="0"
                width="222"
                height="54"
                rx="7"
                fill={selectedTier === 'level1' ? '#255c34' : '#ffffff'}
                stroke="#255c34"
                strokeWidth="1.7"
              />
              <text
                x="129"
                y="21"
                textAnchor="middle"
                fontSize="10"
                fontFamily="ui-monospace, Menlo, monospace"
                fontWeight="700"
                fill={selectedTier === 'level1' ? '#f5c451' : '#255c34'}
              >
                LEVEL I · ROUTING
              </text>
              <text
                x="129"
                y="40"
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={selectedTier === 'level1' ? '#ffffff' : '#111c14'}
              >
                Single vs. Dual Localization
              </text>
            </g>

            {/* Branches Level I -> II & III */}
            <path d="M88 54 L88 72 L58 72 L58 88" fill="none" stroke="#255c34" strokeWidth="1.6" />
            <polygon points="58,92 54,85 62,85" fill="#255c34" />
            <path d="M170 54 L170 72 L200 72 L200 88" fill="none" stroke="#925004" strokeWidth="1.6" />
            <polygon points="200,92 196,85 204,85" fill="#925004" />

            {/* Level II: 10 Single Classes */}
            <g onClick={() => setSelectedTier('level2')} className="cursor-pointer">
              <rect
                x="0"
                y="94"
                width="124"
                height="90"
                rx="7"
                fill={selectedTier === 'level2' ? '#eaf4ec' : '#ffffff'}
                stroke="#255c34"
                strokeWidth={selectedTier === 'level2' ? '2.3' : '1.5'}
              />
              <rect x="0" y="94" width="124" height="24" rx="6" fill="#255c34" />
              <text x="62" y="110" textAnchor="middle" fontSize="9.8" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#ffffff">
                LEVEL II · 10 SINGLE
              </text>
              <text x="9" y="133" fontSize="9.8" fontWeight="700" fill="#111c14">
                Plastid · Mitochon.
              </text>
              <text x="9" y="150" fontSize="9.8" fontWeight="600" fill="#1e2e22">
                ER · Golgi · Vacuole
              </text>
              <text x="9" y="167" fontSize="9.8" fontWeight="600" fill="#1e2e22">
                Membrane · Secreted
              </text>
            </g>

            {/* Level III: 6 Dual Pairs */}
            <g onClick={() => setSelectedTier('level3')} className="cursor-pointer">
              <rect
                x="134"
                y="94"
                width="124"
                height="90"
                rx="7"
                fill={selectedTier === 'level3' ? '#fef7e6' : '#ffffff'}
                stroke="#925004"
                strokeWidth={selectedTier === 'level3' ? '2.3' : '1.5'}
              />
              <rect x="134" y="94" width="124" height="24" rx="6" fill="#925004" />
              <text x="196" y="110" textAnchor="middle" fontSize="9.8" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#ffffff">
                LEVEL III · 6 DUAL
              </text>
              <text x="143" y="133" fontSize="9.8" fontWeight="700" fill="#111c14">
                Plastid + Mitochon.
              </text>
              <text x="143" y="150" fontSize="9.8" fontWeight="600" fill="#1e2e22">
                Nucleus + Cytoplasm
              </text>
              <text x="143" y="167" fontSize="9.8" fontWeight="600" fill="#1e2e22">
                ER / Golgi + Memb.
              </text>
            </g>

            {/* Membrane branch -> Level IV */}
            <path d="M58 184 L58 202 L128 202 L128 212" fill="none" stroke="#1d5166" strokeWidth="1.5" strokeDasharray="3 2" />
            <polygon points="128,216 124,209 132,209" fill="#1d5166" />

            {/* Level IV: Membrane Topology */}
            <g onClick={() => setSelectedTier('level4')} className="cursor-pointer">
              <rect
                x="10"
                y="218"
                width="238"
                height="52"
                rx="7"
                fill={selectedTier === 'level4' ? '#ebf3f7' : '#ffffff'}
                stroke="#1d5166"
                strokeWidth={selectedTier === 'level4' ? '2.3' : '1.5'}
              />
              <text x="129" y="236" textAnchor="middle" fontSize="9.8" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#1d5166">
                LEVEL IV · MEMBRANE TOPOLOGY
              </text>
              <text x="129" y="255" textAnchor="middle" fontSize="11" fontWeight="700" fill="#111c14">
                Single-Pass vs. Multi-Pass TM
              </text>
            </g>
          </g>

          {/* Arrow Stage 03 -> Stage 04 */}
          <line x1="848" y1="180" x2="870" y2="180" stroke="#255c34" strokeWidth="1.8" />
          <polygon points="874,180 867,176 867,184" fill="#255c34" />

          {/* ==================== STAGE 04: OUTPUT REPORT ==================== */}
          <g transform="translate(874, 42)">
            <rect x="0" y="0" width="194" height="202" rx="7" fill="#ffffff" stroke="#aebfb0" strokeWidth="1.3" />
            <rect x="1" y="1" width="192" height="25" rx="6" fill="#eef4ee" />
            <text x="8" y="17" fontSize="9.2" fontWeight="700" fill="#111c14">
              PROTEIN
            </text>
            <text x="78" y="17" fontSize="9.2" fontWeight="700" fill="#111c14">
              CLASS
            </text>
            <text x="154" y="17" fontSize="9.2" fontWeight="700" fill="#111c14">
              PROB
            </text>
            <line x1="0" y1="26" x2="194" y2="26" stroke="#aebfb0" strokeWidth="1.1" />

            {[
              ['RAG1_ORYSJ', 'Secreted', '0.97'],
              ['RBL_ORYSA', 'Plastid', '0.99'],
              ['PSBA_ORYSA', 'Multi-Pass', '0.95'],
              ['OS01G01010', 'Plas+Mito', '0.91'],
              ['OS03G18980', 'Nuc+Cyto', '0.93'],
            ].map(([prot, cls, sc], idx) => {
              const y = 46 + idx * 33;
              return (
                <g key={prot}>
                  <text x="8" y={y} fontSize="9.2" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#111c14">
                    {prot}
                  </text>
                  <text x="78" y={y} fontSize="9.5" fontWeight="700" fill="#255c34">
                    {cls}
                  </text>
                  <text x="156" y={y} fontSize="9.5" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#925004">
                    {sc}
                  </text>
                  {idx < 4 && <line x1="6" y1={y + 11} x2="188" y2={y + 11} stroke="#d4e1d6" strokeWidth="0.9" />}
                </g>
              );
            })}

            <text x="2" y="226" fontSize="10" fontWeight="700" fill="#111c14">
              4 Tab-Delimited Exports:
            </text>
            <text x="2" y="244" fontSize="9.5" fontFamily="ui-monospace, Menlo, monospace" fontWeight="600" fill="#1e2e22">
              Level I–IV TSV + 30-day URL
            </text>
            <text x="2" y="261" fontSize="9.5" fontFamily="ui-monospace, Menlo, monospace" fontWeight="700" fill="#255c34">
              CLI: RSLpred-2.0.tar.gz
            </text>
          </g>
        </svg>
      </div>

      {/* Interactive Selected Tier Readout Strip directly under the Top Pipeline */}
      <div className="border-t border-[var(--line-strong)] bg-[var(--bg)] px-5 py-4 text-[15px]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select RSLpred-2.0 tier">
            {TIER_DETAILS.map((tier) => {
              const isSelected = tier.id === selectedTier;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setSelectedTier(tier.id)}
                  aria-pressed={isSelected}
                  className={`rounded-lg border px-3.5 py-1.5 font-mono text-sm font-bold transition ${
                    isSelected
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--line-strong)] bg-white text-[var(--ink)] hover:border-[var(--accent)]'
                  }`}
                >
                  {tier.code}
                </button>
              );
            })}
            <span className="ml-1 text-base font-bold text-[var(--ink)] sm:text-lg">{active.title}</span>
          </div>
          <span className="font-mono text-xs font-bold text-[var(--cobalt)] sm:text-sm">{active.checkpoint}</span>
        </div>

        <p className="mt-2 leading-relaxed text-[var(--ink)]">{active.summary}</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {active.classes.map((cls) => (
              <span
                key={cls}
                className="rounded-md border border-[var(--line-strong)] bg-white px-3 py-1 font-mono text-[13px] font-semibold text-[var(--ink)]"
              >
                {cls}
              </span>
            ))}
          </div>
          <span className="text-sm font-medium text-[var(--ink-secondary)]">{active.markerNote}</span>
        </div>
      </div>
    </div>
  );
}

const RSLPRED2_BIBTEX = `@article{duhan2025rslpred2,
  title={RSLpred2: An Integrated Web Server for the Annotation of Rice Proteome Subcellular Localization Using Deep Learning},
  author={Duhan, Naveen and Kaundal, Rakesh},
  journal={Rice},
  volume={18},
  pages={58},
  year={2025},
  doi={10.1186/s12284-025-00767-7}
}`;

export function CopyRslBibtexButton() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    void navigator.clipboard.writeText(RSLPRED2_BIBTEX).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <button type="button" onClick={handleCopy} className="btn-outline py-2 px-4 text-sm">
      {copied ? <Check className="h-4 w-4 text-[var(--accent)]" /> : <Copy className="h-4 w-4" />}
      <span>{copied ? 'BibTeX Copied' : 'Copy BibTeX'}</span>
    </button>
  );
}
