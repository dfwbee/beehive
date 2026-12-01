import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownRight, ArrowRight, ArrowUpRight, PhoneCall } from 'lucide-react';
import { studioConfig } from '../config/studio';
import { type ProjectStatus } from '../data/projects';
import { useProjects } from '../context/ProjectsContext';
import { pricingTiers, servicesData } from '../data/services';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ProjectCard } from '../components/ProjectCard';
import { ProjectFilmStrip } from '../components/ProjectFilmStrip';
import { ProjectQuiz } from '../components/ProjectQuiz';
import { Reveal } from '../components/Reveal';

type FilterMode = 'all' | ProjectStatus;

export function HomePage() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const { projects } = useProjects();

  useDocumentMeta({
    title: studioConfig.seo.defaultTitle,
    description: studioConfig.seo.defaultDescription,
  });

  const filteredProjects =
    filter === 'all' ? projects : projects.filter((p) => p.status === filter);
  const inBuildProjects = projects.filter((p) => p.status === 'in-development');
  const liveCount = projects.filter((p) => p.status === 'live').length;

  const scrollToWork = () => {
    const el = document.getElementById('selected-work');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* 1. EDITORIAL HERO SECTION */}
      <section className="relative architectural-grid-bg border-b border-[#242522]/10">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-14 items-end">
            {/* Left Column: Editorial Typography & CTAs */}
            <div className="lg:col-span-8 space-y-8">
              <div className="space-y-6">
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  className="font-index text-[11px] sm:text-xs tracking-[0.16em] uppercase text-[#6A745C]"
                >
                  {studioConfig.originLine}
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
                  className="font-editorial text-[clamp(2.85rem,5.8vw,5.4rem)] leading-[1.02] tracking-[-0.02em] text-[#242522] editorial-balance max-w-3xl"
                >
                  We build digital experiences with{' '}
                  <span className="italic text-[#6A745C] font-normal">intent</span>.
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.55, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
                  className="text-base sm:text-lg text-[#66635B] leading-[1.65] max-w-xl"
                >
                  Thoughtful websites and digital products, designed to make businesses feel
                  distinctive and work beautifully.
                </motion.p>

                {/* Who This Is For */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                  className="text-xs sm:text-sm text-[#242522]/85 border-t border-[#242522]/12 pt-4 max-w-xl leading-relaxed"
                >
                  <span className="font-index uppercase tracking-[0.1em] text-[#6A745C] mr-2">
                    Who this is for:
                  </span>
                  {studioConfig.audienceLine}
                </motion.p>
              </div>

              {/* Hero CTAs */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-wrap items-center gap-3.5 pt-2"
              >
                <button
                  type="button"
                  onClick={scrollToWork}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Explore selected work</span>
                  <ArrowDownRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <a
                  href={studioConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-medium tracking-[0.08em] uppercase border border-[#242522]/25 text-[#242522] hover:bg-[#EAE3D5] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <PhoneCall className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Book a call</span>
                </a>

                <Link
                  to="/book"
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-xs font-medium tracking-[0.08em] uppercase text-[#66635B] hover:text-[#242522] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <span>Start a project</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </Link>
              </motion.div>
            </div>

            {/* Right Column: Quiet Editorial Studio Index */}
            <div className="lg:col-span-4 border-t lg:border-t-0 lg:border-l border-[#242522]/12 pt-8 lg:pt-0 lg:pl-10 space-y-5 text-xs">
              <div className="space-y-1">
                <span className="font-index uppercase tracking-[0.12em] text-[#66635B] block">
                  Principal
                </span>
                <span className="font-editorial text-2xl text-[#242522] block">
                  {studioConfig.principalName}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t border-[#242522]/10 pt-4">
                <div>
                  <span className="font-index uppercase tracking-[0.1em] text-[#66635B] block mb-1">
                    Portfolio
                  </span>
                  <span className="text-sm text-[#242522]">
                    {liveCount} Live · {inBuildProjects.length} In Build
                  </span>
                </div>
                <div>
                  <span className="font-index uppercase tracking-[0.1em] text-[#66635B] block mb-1">
                    Starting From
                  </span>
                  <span className="font-index text-sm text-[#6A745C] font-medium">₦100,000</span>
                </div>
              </div>

              <div className="border-t border-[#242522]/10 pt-4 flex items-center justify-between gap-4">
                <span className="text-[#66635B]">Direct Line</span>
                <a
                  href={`mailto:${studioConfig.email}`}
                  className="font-index text-[#242522] hover:text-[#6A745C] transition-colors truncate"
                >
                  {studioConfig.email}
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. SKILLS & TOOLS + CURRENTLY BUILDING STRIP */}
      <section className="border-b border-[#242522]/10 bg-[#EAE3D5]/55">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-10 space-y-8">
          {/* Skills & Tools Strip */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#242522]/10">
            <span className="font-index text-[11px] uppercase tracking-[0.14em] text-[#66635B] shrink-0">
              Core Stack & Tools
            </span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#242522]">
              {studioConfig.skills.map((skill, idx) => (
                <span key={skill} className="inline-flex items-center gap-5">
                  <span>{skill}</span>
                  {idx < studioConfig.skills.length - 1 && (
                    <span className="text-[#66635B]/45" aria-hidden="true">
                      /
                    </span>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Currently Building Strip */}
          {inBuildProjects.length > 0 && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-3 space-y-1">
                <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#6A745C]">
                  Currently Building
                </p>
                <p className="text-xs text-[#66635B]">Active studio builds in engineering</p>
              </div>
              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {inBuildProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    to={`/work/${proj.slug}`}
                    className="group border border-[#242522]/12 bg-[#F3EFE6] hover:border-[#6A745C] p-4 flex items-center justify-between gap-4 transition-colors"
                  >
                    <div className="min-w-0">
                      <span className="font-index text-[10px] uppercase tracking-[0.1em] text-[#8A7148] block">
                        {proj.index} · {proj.statusLabel}
                      </span>
                      <span className="font-editorial text-2xl text-[#242522] group-hover:text-[#6A745C] transition-colors block">
                        {proj.title}
                      </span>
                      <span className="text-xs text-[#66635B] truncate block">
                        {proj.category}
                      </span>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#66635B] group-hover:text-[#6A745C] shrink-0 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 3. SELECTED PROJECTS (LIVE SCREENSHOTS + FILTERS) */}
      <section
        id="selected-work"
        className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28"
      >
        <Reveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#242522]/12">
            <div className="space-y-3 max-w-2xl">
              <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#6A745C]">
                01. Selected Works
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#242522] leading-[1.08] editorial-balance">
                Products & platforms built for real use.
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter projects by status"
              className="inline-flex items-center gap-1 bg-[#EAE3D5] p-1 border border-[#242522]/12 self-start md:self-auto"
            >
              {(
                [
                  { id: 'all', label: 'All work' },
                  { id: 'live', label: 'Live' },
                  { id: 'in-development', label: 'In development' },
                ] as const
              ).map((tab) => {
                const isActive = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    aria-pressed={isActive}
                    className={`relative px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive ? 'text-[#F3EFE6]' : 'text-[#66635B] hover:text-[#242522]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="home-work-filter"
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 bg-[#242522]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Reveal>

        <AnimatePresence mode="wait">
          <motion.div
            key={filter}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-16"
          >
            {filteredProjects.map((project, idx) => {
              const isWideRow = filter === 'all' && (idx === 0 || idx === 3 || idx === 6);
              const colClass =
                filter === 'all'
                  ? idx === 0
                    ? 'md:col-span-7'
                    : idx === 1
                    ? 'md:col-span-5'
                    : idx === 2
                    ? 'md:col-span-5'
                    : idx === 3
                    ? 'md:col-span-7'
                    : idx === 6
                    ? 'md:col-span-12'
                    : 'md:col-span-6'
                  : 'md:col-span-6';

              return (
                <div key={project.id} className={colClass}>
                  <ProjectCard
                    project={project}
                    featured={isWideRow}
                    indexDelay={idx * 0.04}
                  />
                </div>
              );
            })}
          </motion.div>
        </AnimatePresence>

        {/* Horizontal Film Strip */}
        <Reveal delay={0.08}>
          <div className="mt-20 pt-14 border-t border-[#242522]/12">
            <ProjectFilmStrip />
          </div>
        </Reveal>
      </section>

      {/* 4. STUDIO INTRODUCTION */}
      <section className="border-y border-[#242522]/10 bg-[#EAE3D5]/45">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4 space-y-3">
              <Reveal>
                <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#6A745C]">
                  02. Studio Philosophy
                </p>
                <p className="text-sm text-[#66635B] pt-2 leading-relaxed">
                  Independent practice led by {studioConfig.principalName}, uniting interface craft
                  and full-stack systems.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <Reveal variant="mask">
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#242522] leading-[1.08] editorial-balance">
                  Digital, with a human point of view.
                </h2>
              </Reveal>

              <Reveal delay={0.08}>
                <p className="text-base sm:text-lg text-[#66635B] leading-[1.7] max-w-2xl">
                  We bring ideas to life through considered design and purposeful development. From
                  the first sketch to the final interaction, every detail has a reason to be there.
                </p>
              </Reveal>

              <Reveal delay={0.12}>
                <div className="pt-2">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#242522] hover:text-[#6A745C] transition-colors"
                  >
                    <span>About {studioConfig.name}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* 6. SERVICES & PRICE LIST PREVIEW + PROJECT QUIZ */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-20">
        <div>
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#242522]/12">
              <div className="space-y-3">
                <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#6A745C]">
                  03. Capabilities & Price Guide
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#242522] leading-[1.08]">
                  Disciplines & Recommended Starting Prices
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#242522] hover:text-[#6A745C] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View full price list & breakdown</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="divide-y divide-[#242522]/12">
            {servicesData.map((service, idx) => (
              <Reveal key={service.id} delay={idx * 0.05}>
                <div className="py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start group">
                  <div className="lg:col-span-4 flex items-baseline gap-4">
                    <span className="font-index text-xs text-[#66635B]">{service.index}</span>
                    <h3 className="font-editorial text-3xl sm:text-4xl text-[#242522] group-hover:text-[#6A745C] transition-colors">
                      {service.title}
                    </h3>
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-sm sm:text-base text-[#66635B] leading-relaxed">
                      {service.summary}
                    </p>
                  </div>
                  <div className="lg:col-span-3 flex flex-col gap-1.5 text-xs text-[#242522]">
                    {service.deliverables.slice(0, 4).map((item) => (
                      <span key={item} className="leading-relaxed">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          {/* 5 Starting Tiers Strip */}
          <Reveal delay={0.08}>
            <div className="mt-8 border border-[#242522]/14 bg-[#EAE3D5]/60 divide-y divide-[#242522]/12">
              {pricingTiers.map((tier) => (
                <div
                  key={tier.id}
                  className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-[#EAE3D5] transition-colors"
                >
                  <div className="md:col-span-4 space-y-1">
                    <span className="font-index text-[11px] text-[#66635B] block">
                      {tier.index} · {tier.timeline}
                    </span>
                    <h4 className="font-editorial text-2xl sm:text-3xl text-[#242522]">
                      {tier.name}
                    </h4>
                  </div>
                  <div className="md:col-span-3">
                    <span className="font-index text-lg text-[#6A745C] font-medium block">
                      {tier.priceDisplay}
                    </span>
                    <span className="text-xs text-[#66635B]">{tier.rangeSummary}</span>
                  </div>
                  <div className="md:col-span-3 text-xs text-[#66635B] leading-relaxed">
                    {tier.idealFor}
                  </div>
                  <div className="md:col-span-2 flex md:justify-end">
                    <Link
                      to={`/book?tier=${tier.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#242522] hover:text-[#6A745C] transition-colors whitespace-nowrap"
                    >
                      <span>Book slot</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* 3-Click Project Quiz */}
        <Reveal delay={0.08}>
          <ProjectQuiz />
        </Reveal>
      </section>

      {/* 7. CONTACT CTA */}
      <section className="border-t border-[#242522]/12 bg-[#EAE3D5]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-6">
              <Reveal>
                <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#6A745C]">
                  04. Start a Conversation
                </p>
              </Reveal>
              <Reveal variant="mask" delay={0.05}>
                <h2 className="font-editorial text-5xl sm:text-6xl lg:text-7xl leading-[1.02] editorial-balance text-[#242522]">
                  Let’s make something{' '}
                  <span className="italic text-[#6A745C] font-normal">matter</span>.
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="text-base text-[#66635B] max-w-xl leading-relaxed">
                  Ready to build a website, salon or club booking platform, or custom web app? Book
                  a build slot directly or start a quick call on WhatsApp.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2.5 px-7 py-4 text-xs font-semibold tracking-[0.08em] uppercase bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                <span>Book a Build Slot</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={studioConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-index text-[#242522] hover:text-[#6A745C] underline underline-offset-4 transition-colors"
              >
                Book a call · WhatsApp {studioConfig.whatsappDisplay}
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
