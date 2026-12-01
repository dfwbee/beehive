import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

export function NotFoundPage() {
  useDocumentMeta({
    title: `Page Not Found — ${studioConfig.name}`,
    description: `The requested page could not be found on ${studioConfig.name}.`,
  });

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-24 sm:py-32">
      <div className="max-w-2xl space-y-6">
        <p className="font-index text-xs tracking-[0.14em] uppercase text-[#6A745C]">
          Error 404 · Route Not Found
        </p>
        <h1 className="font-editorial text-5xl sm:text-6xl text-[#242522] leading-[1.05]">
          This page doesn’t exist in the archive.
        </h1>
        <p className="text-base text-[#66635B] leading-relaxed">
          The URL may have changed or been mistyped. Return to the studio overview or explore
          selected client case studies.
        </p>
        <div className="pt-4 flex flex-wrap items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-medium tracking-[0.08em] uppercase border border-[#242522]/25 text-[#242522] hover:bg-[#EAE3D5] transition-colors"
          >
            <span>Explore selected work</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
