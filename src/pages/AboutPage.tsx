import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { Reveal } from '../components/Reveal';

const principles = [
  {
    index: '01',
    title: 'Attention to detail',
    body: 'Typography, spacing, micro-interactions, and edge-case validation all shape how trustworthy a product feels. Nothing is treated as decorative filler.',
  },
  {
    index: '02',
    title: 'Complete digital experiences',
    body: 'Working across both design and engineering removes the gap between visual concepts and production code. What gets designed is built cleanly.',
  },
  {
    index: '03',
    title: 'Understanding business needs',
    body: 'A Lagos hardware vendor needs fast technical quotation, while a nail studio needs automated 30% deposit logic. Architecture follows real operations.',
  },
  {
    index: '04',
    title: 'Clean and functional development',
    body: 'Maintainable TypeScript, structured data models, predictable routing, and accessible interfaces that hold up after launch day.',
  },
  {
    index: '05',
    title: 'Balance between aesthetics and usability',
    body: 'Editorial restraint should never slow down a booking flow or hide key information. Visual distinction and everyday clarity work together.',
  },
];

export function AboutPage() {
  useDocumentMeta({
    title: `About — ${studioConfig.name}`,
    description: `${studioConfig.name} is an independent digital studio led by ${studioConfig.principalName}, combining UI/UX design, frontend engineering, and full-stack product delivery.`,
  });

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
      {/* Header */}
      <header className="space-y-6 pb-14 border-b border-[#F3E6D8]/12">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]"
        >
          About the Studio · {studioConfig.location}
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
          className="font-editorial text-5xl sm:text-6xl lg:text-7xl text-[#F3E6D8] leading-[1.03] editorial-balance max-w-4xl"
        >
          An independent practice built around{' '}
          <span className="italic text-[#C68642] font-normal">complete</span> product craft.
        </motion.h1>
      </header>

      {/* Studio Perspective */}
      <section className="py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 border-b border-[#F3E6D8]/12">
        <div className="lg:col-span-4 space-y-3">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              Independent Practice
            </h2>
            <p className="text-sm text-[#C9B19B] pt-2 leading-relaxed max-w-xs">
              Direct collaboration with {studioConfig.principalName} from first conversation through
              final deployment.
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-8 space-y-6 text-base sm:text-lg text-[#F3E6D8] leading-[1.75]">
          <Reveal>
            <p>
              {studioConfig.name} is an independently operated digital development studio founded
              and led by {studioConfig.principalName}. Instead of handing projects through layers
              of account managers and disconnected teams, every engagement is designed, architected,
              and built directly.
            </p>
          </Reveal>
          <Reveal delay={0.06}>
            <p className="text-[#C9B19B]">
              The studio brings together design thinking, frontend engineering, backend development,
              and practical problem-solving. Whether building an AI perspective platform, an online
              culinary storefront, an IT helpdesk, a hardware quotation portal, or a custom booking
              engine with deposit rules and admin dashboards, the focus stays on shipping software
              that works reliably for real businesses.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="pt-4 border-t border-[#F3E6D8]/10">
              <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C9B19B] mb-3">
                Core Stack & Tooling
              </p>
              <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-index text-[#C68642]">
                {studioConfig.skills.map((skill) => (
                  <span key={skill}>{skill}</span>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Five Core Standards */}
      <section className="py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 border-b border-[#F3E6D8]/12">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              Operating Principles
            </h2>
          </Reveal>
        </div>

        <div className="lg:col-span-8 divide-y divide-[#F3E6D8]/12 border-t border-b border-[#F3E6D8]/12">
          {principles.map((item, idx) => (
            <Reveal key={item.index} delay={idx * 0.04}>
              <div className="py-7 grid grid-cols-1 sm:grid-cols-12 gap-4 items-baseline">
                <span className="sm:col-span-2 font-index text-xs text-[#C68642]">
                  {item.index}
                </span>
                <h3 className="sm:col-span-4 font-editorial text-2xl sm:text-3xl text-[#F3E6D8]">
                  {item.title}
                </h3>
                <p className="sm:col-span-6 text-sm text-[#C9B19B] leading-relaxed">{item.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Bottom CTAs */}
      <Reveal delay={0.08}>
        <section className="pt-16 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#F3E6D8]">
              Ready to build something considered?
            </h2>
            <p className="text-sm text-[#C9B19B]">
              Review recent case studies, reserve a build slot, or reach out directly.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              to="/work"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-medium tracking-[0.08em] uppercase border border-[#F3E6D8]/25 text-[#F3E6D8] hover:bg-[#2A1C13] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Explore work</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Book a Build</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
