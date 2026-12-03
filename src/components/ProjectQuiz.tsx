import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
import { pricingTiers } from '../data/services';
import { studioConfig } from '../config/studio';

const step1Options = [
  { id: 'salon', label: 'Salon / Beauty Studio' },
  { id: 'restaurant', label: 'Restaurant / Food Brand' },
  { id: 'club', label: 'Sports Club / Lounge' },
  { id: 'shop', label: 'Shop / Hardware Vendor' },
  { id: 'custom', label: 'SaaS / AI / Custom Startup' },
];

const step2Options = [
  { id: 'presence', label: 'Launch Brand & Look Credible Online' },
  { id: 'catalog', label: 'Showcase Menu / Products & Take Orders' },
  { id: 'booking', label: 'Book Appointments + Collect Deposits' },
  { id: 'fullstack', label: 'Custom Web App / Helpdesk / Portal' },
  { id: 'ai', label: 'AI-Powered Product or Smart Assistant' },
];

const step3Options = [
  { id: 'fast', label: 'As soon as possible (1–2 weeks)' },
  { id: 'standard', label: 'Standard build (2–4 weeks)' },
  { id: 'flexible', label: 'Full product scope (4–8 weeks)' },
];

export function ProjectQuiz() {
  const [business, setBusiness] = useState<string | null>(null);
  const [goal, setGoal] = useState<string | null>(null);
  const [timeline, setTimeline] = useState<string | null>(null);

  const currentStep = !business ? 1 : !goal ? 2 : !timeline ? 3 : 4;

  const getRecommendedTier = () => {
    if (goal === 'ai') return pricingTiers[4]; // AI-Powered Web Product (₦800,000)
    if (goal === 'fullstack' || business === 'custom') return pricingTiers[3]; // Full-Stack App (₦600,000)
    if (goal === 'booking' || business === 'salon' || business === 'club') return pricingTiers[2]; // Booking (₦350,000)
    if (goal === 'catalog' || business === 'restaurant' || business === 'shop') return pricingTiers[1]; // Business & Catalogue (₦200,000)
    return pricingTiers[0]; // Brand Landing (₦100,000)
  };

  const recommended = getRecommendedTier();

  const resetQuiz = () => {
    setBusiness(null);
    setGoal(null);
    setTimeline(null);
  };

  return (
    <div className="border border-[#F3E6D8]/14 bg-[#2A1C13]/85 p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#F3E6D8]/12">
        <div className="space-y-1">
          <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C68642]">
            Interactive Scope Finder · 3 Clicks
          </p>
          <h3 className="font-editorial text-3xl sm:text-4xl text-[#F3E6D8]">
            What are you building?
          </h3>
        </div>
        {currentStep > 1 && (
          <button
            type="button"
            onClick={resetQuiz}
            className="inline-flex items-center gap-1.5 text-xs font-index text-[#C9B19B] hover:text-[#F3E6D8] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Start over</span>
          </button>
        )}
      </div>

      <div className="pt-8">
        {currentStep === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <p className="text-sm text-[#C9B19B]">
              Step 01 / 03 — Which best describes your business or idea?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {step1Options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setBusiness(opt.id)}
                  className="text-left px-5 py-4 border border-[#F3E6D8]/16 bg-[#1F140E] text-sm text-[#F3E6D8] hover:border-[#C68642] hover:bg-[#382519] transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {currentStep === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <p className="text-sm text-[#C9B19B]">
              Step 02 / 03 — What is the primary job the site needs to handle?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {step2Options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setGoal(opt.id)}
                  className="text-left px-5 py-4 border border-[#F3E6D8]/16 bg-[#1F140E] text-sm text-[#F3E6D8] hover:border-[#C68642] hover:bg-[#382519] transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {currentStep === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <p className="text-sm text-[#C9B19B]">
              Step 03 / 03 — What timeline are you aiming for?
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {step3Options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTimeline(opt.id)}
                  className="text-left px-5 py-4 border border-[#F3E6D8]/16 bg-[#1F140E] text-sm text-[#F3E6D8] hover:border-[#C68642] hover:bg-[#382519] transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {currentStep === 4 && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-[#1F140E] border border-[#F3E6D8]/18 p-6 sm:p-8"
          >
            <div className="lg:col-span-8 space-y-3">
              <span className="font-index text-xs uppercase tracking-[0.12em] text-[#C68642]">
                Recommended Package · {recommended.timeline}
              </span>
              <h4 className="font-editorial text-3xl sm:text-4xl text-[#F3E6D8]">
                {recommended.name} — {recommended.priceDisplay}
              </h4>
              <p className="text-sm text-[#C9B19B] leading-relaxed max-w-2xl">
                {recommended.summary} Range: {recommended.rangeSummary}. Starting booking deposit:{' '}
                {recommended.depositDisplay}.
              </p>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3">
              <Link
                to={`/book?tier=${recommended.id}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap"
              >
                <span>Book This Package</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={studioConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 text-xs font-medium uppercase tracking-[0.08em] border border-[#F3E6D8]/25 text-[#F3E6D8] hover:bg-[#382519] transition-colors whitespace-nowrap"
              >
                <span>Ask on WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
