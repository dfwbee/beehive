import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import {
  pricingBreakdown,
  pricingTiers,
  processPhases,
  servicesData,
} from '../data/services';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal } from '../components/Reveal';

export function ServicesPage() {
  useDocumentMeta({
    title: `Services & Price List — ${studioConfig.name}`,
    description:
      'Web design, full-stack web development, digital products, and clear Nigerian Naira pricing packages by BEE HIVE.',
  });

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
      {/* Header */}
      <header className="space-y-6 pb-14 border-b border-[#F3E6D8]/14">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]"
        >
          Capabilities & Transparent Price List
        </motion.p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 font-editorial text-5xl sm:text-6xl lg:text-7xl text-[#F3E6D8] leading-[1.03] editorial-balance"
          >
            Design & engineering under one{' '}
            <span className="italic text-[#C68642] font-normal">roof</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 text-sm sm:text-base text-[#C9B19B] leading-relaxed"
          >
            Practical starting pricing for local businesses, booking platforms, and full-stack
            software.
          </motion.p>
        </div>
      </header>

      {/* Recommended Starting Prices */}
      <section className="py-16 border-b border-[#F3E6D8]/14 space-y-10">
        <Reveal>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]">
                Recommended Starting Prices
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F3E6D8]">
                Build Packages & Deposits
              </h2>
            </div>
            <p className="text-xs text-[#C9B19B] max-w-sm">
              Every build starts with a 50% deposit via Moniepoint transfer (
              {studioConfig.bankTransfer.accountNumber}) or Paystack.
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pricingTiers.map((tier, idx) => (
            <Reveal key={tier.id} delay={idx * 0.04}>
              <div className="h-full border border-[#F3E6D8]/14 bg-[#2A1C13]/85 p-7 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between text-xs font-index text-[#C9B19B]">
                    <span>TIER {tier.index}</span>
                    <span>{tier.timeline}</span>
                  </div>
                  <h3 className="font-editorial text-3xl text-[#F3E6D8]">{tier.name}</h3>
                  <div>
                    <span className="font-index text-2xl text-[#C68642] font-medium block">
                      {tier.priceDisplay}
                    </span>
                    <span className="text-xs text-[#C9B19B] block mt-1">
                      {tier.depositDisplay}
                    </span>
                  </div>
                  <p className="text-sm text-[#C9B19B] leading-relaxed">{tier.summary}</p>
                  <ul className="space-y-2 pt-3 border-t border-[#F3E6D8]/12 text-xs sm:text-sm text-[#F3E6D8]">
                    {tier.includes.map((inc) => (
                      <li key={inc} className="flex gap-2.5">
                        <span className="font-index text-xs text-[#C68642] pt-0.5">✓</span>
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-4 border-t border-[#F3E6D8]/12 flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#C9B19B]">{tier.idealFor}</span>
                  <Link
                    to={`/book?tier=${tier.id}`}
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-semibold uppercase tracking-[0.08em] bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Book this tier</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Full Range Price Table */}
        <Reveal delay={0.08}>
          <div className="pt-8 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
              <h3 className="font-editorial text-3xl text-[#F3E6D8]">
                Detailed Build Range Breakdown
              </h3>
              <span className="font-index text-xs text-[#C9B19B]">
                All estimates in Nigerian Naira (NGN)
              </span>
            </div>

            <div className="border border-[#F3E6D8]/14 bg-[#2A1C13]/65 divide-y divide-[#F3E6D8]/12">
              {pricingBreakdown.map((item) => (
                <div
                  key={item.name}
                  className="px-5 py-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 items-center hover:bg-[#382519] transition-colors"
                >
                  <span className="sm:col-span-5 font-medium text-sm text-[#F3E6D8]">
                    {item.name}
                  </span>
                  <span className="sm:col-span-3 text-xs text-[#C9B19B]">{item.category}</span>
                  <span className="sm:col-span-2 font-index text-sm text-[#C68642] font-medium">
                    {item.range}
                  </span>
                  <div className="sm:col-span-2 sm:text-right">
                    <Link
                      to={`/book?tier=${item.tierId}`}
                      className="inline-flex items-center gap-1 text-xs font-medium uppercase tracking-[0.06em] text-[#F3E6D8] hover:text-[#C68642]"
                    >
                      <span>Select</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* Core Disciplines */}
      <section className="divide-y divide-[#F3E6D8]/12">
        {servicesData.map((service, idx) => (
          <Reveal key={service.id} delay={idx * 0.05}>
            <div className="py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-4 space-y-3">
                <span className="font-index text-xs text-[#C9B19B] block">{service.index}</span>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#F3E6D8]">
                  {service.title}
                </h2>
                <p className="text-sm text-[#C68642] pt-2 leading-relaxed max-w-xs">
                  {service.outcomeFocus}
                </p>
              </div>

              <div className="lg:col-span-4">
                <p className="text-base text-[#C9B19B] leading-[1.7]">{service.summary}</p>
              </div>

              <div className="lg:col-span-4 border border-[#F3E6D8]/14 bg-[#2A1C13]/80 p-6">
                <h3 className="font-index text-[11px] uppercase tracking-[0.12em] text-[#C9B19B] pb-4 border-b border-[#F3E6D8]/12">
                  Core Deliverables
                </h3>
                <ul className="divide-y divide-[#F3E6D8]/10 pt-1">
                  {service.deliverables.map((item) => (
                    <li key={item} className="py-2.5 text-sm text-[#F3E6D8]">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        ))}
      </section>

      {/* Delivery Process */}
      <section className="mt-8 pt-16 border-t border-[#F3E6D8]/14">
        <Reveal>
          <div className="space-y-3 mb-12">
            <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]">
              How Projects Move Forward
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl text-[#F3E6D8]">
              A structured build process.
            </h2>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#F3E6D8]/14">
          {processPhases.map((phase, idx) => (
            <Reveal key={phase.step} delay={idx * 0.05}>
              <div className="h-full border-r border-b border-[#F3E6D8]/14 p-6 sm:p-7 space-y-4 bg-[#2A1C13]/65">
                <span className="font-index text-xs text-[#C68642] block">{phase.step}</span>
                <h3 className="font-editorial text-2xl text-[#F3E6D8]">{phase.title}</h3>
                <p className="text-sm text-[#C9B19B] leading-relaxed">{phase.detail}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Project Enquiry CTA */}
      <Reveal delay={0.08}>
        <section className="mt-20 border border-[#F3E6D8]/14 bg-[#2A1C13] p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="space-y-3 max-w-2xl">
            <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C68642]">
              Ready When You Are
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl leading-[1.08] editorial-balance text-[#F3E6D8]">
              Lock your build slot or talk through your idea first.
            </h2>
            <p className="text-sm sm:text-base text-[#C9B19B] leading-relaxed">
              Book directly with manual Moniepoint transfer or open a quick WhatsApp call with{' '}
              {studioConfig.principalName}.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/book"
              className="inline-flex items-center gap-2.5 px-7 py-4 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap"
            >
              <span>Book a Build</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <a
              href={studioConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-4 text-xs font-medium tracking-[0.08em] uppercase border border-[#F3E6D8]/25 text-[#F3E6D8] hover:bg-[#382519] transition-colors whitespace-nowrap"
            >
              <span>Book a Call</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
