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
        <p className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
          Error 404 · Route Not Found
        </p>
        <h1 className="font-editorial text-5xl sm:text-6xl text-[#F3E6D8] leading-[1.05]">
          This page doesn’t exist in the archive.
        </h1>
        <p className="text-base text-[#C9B19B] leading-relaxed">
          The URL may have changed or been mistyped. Return to the studio overview or explore
          selected client case studies.
        </p>
        <div className="pt-4 flex flex-wrap items-center gap-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
          <Link
            to="/work"
            className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-medium tracking-[0.08em] uppercase border border-[#F3E6D8]/25 text-[#F3E6D8] hover:bg-[#2A1C13] transition-colors"
          >
            <span>Explore selected work</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
