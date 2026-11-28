import Image from 'next/image';
import Link from 'next/link';
import { withBasePath } from '@/lib/base-path';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--line-strong)] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="space-y-1.5">
            <p className="text-base font-bold text-[var(--ink)]">
              RSLpred-2.0 · Rice Proteome Subcellular Localization Server
            </p>
            <p className="text-sm text-[var(--muted)]">
              Kaundal Artificial Intelligence &amp; Advanced Bioinformatics Laboratory (KAABiL), Utah State University.
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-sm font-semibold text-[var(--accent)]">
              <Link href="/prediction" className="hover:underline">
                Predict Localization
              </Link>
              <Link href="/download" className="hover:underline">
                CLI Package
              </Link>
              <Link href="/help" className="hover:underline">
                User Guide
              </Link>
              <a
                href="https://doi.org/10.1186/s12284-025-00767-7"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Rice (2025) 18:58 · DOI: 10.1186/s12284-025-00767-7
              </a>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a
              href="https://kaabil.net"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-opacity hover:opacity-75"
            >
              <Image
                src={withBasePath('/assets/images/lab_logo_red.png')}
                alt="KAABiL Lab"
                width={110}
                height={32}
                className="h-8 w-auto object-contain"
              />
            </a>
            <a
              href="https://usu.edu"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-opacity hover:opacity-75"
            >
              <Image
                src={withBasePath('/assets/images/usulogo2.png')}
                alt="Utah State University"
                width={106}
                height={32}
                className="h-8 w-auto object-contain"
              />
            </a>
            <a
              href="https://psc.usu.edu"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-opacity hover:opacity-75"
            >
              <Image
                src={withBasePath('/assets/images/PSC_NoTower_Blue.png')}
                alt="USU Plants, Soils and Climate"
                width={172}
                height={32}
                className="h-8 w-auto object-contain"
              />
            </a>
          </div>
        </div>

        <div className="mt-6 border-t border-[var(--line)] pt-4 text-sm text-[var(--ink-secondary)] sm:flex sm:items-center sm:justify-between">
          <span>&copy; {new Date().getFullYear()} KAABiL Lab, Utah State University. Open academic web resource.</span>
          <span>Contact: naveen.duhan@usu.edu · rkaundal@usu.edu</span>
        </div>
      </div>
    </footer>
  );
}
