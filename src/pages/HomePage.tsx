import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { studioConfig } from '../config/studio';
import { type ProjectStatus } from '../data/projects';
import { useProjects } from '../context/ProjectsContext';
import { pricingTiers, servicesData } from '../data/services';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { SphereArchiveStage } from '../components/SphereArchiveStage';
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

  const scrollToWork = () => {
    const el = document.getElementById('selected-work');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* 1. SPATIAL 3D FIBONACCI ARCHIVE HERO */}
      <SphereArchiveStage projects={projects} onExploreWork={scrollToWork} />

      {/* 2. SKILLS & TOOLS + CURRENTLY BUILDING STRIP */}
      <section className="border-b border-[#F3E6D8]/12 bg-[#2A1C13]/75">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-10 space-y-8">
          {/* Skills & Tools Strip */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-8 border-b border-[#F3E6D8]/10">
            <span className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C9B19B] shrink-0">
              Core Stack & Tools
            </span>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-[#F3E6D8]">
              {studioConfig.skills.map((skill, idx) => (
                <span key={skill} className="inline-flex items-center gap-5">
                  <span>{skill}</span>
                  {idx < studioConfig.skills.length - 1 && (
                    <span className="text-[#C9B19B]/45" aria-hidden="true">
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
                <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C68642]">
                  Currently Building
                </p>
                <p className="text-xs text-[#C9B19B]">Active studio builds in engineering</p>
              </div>
              <div className="lg:col-span-9 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {inBuildProjects.map((proj) => (
                  <Link
                    key={proj.id}
                    to={`/work/${proj.slug}`}
                    className="group border border-[#F3E6D8]/14 bg-[#1F140E] hover:border-[#C68642] hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.35)] p-4 flex items-center justify-between gap-4 transition-all duration-300"
                  >
                    <div className="min-w-0">
                      <span className="font-index text-[10px] uppercase tracking-[0.1em] text-[#D99B58] block">
                        {proj.index} · {proj.statusLabel}
                      </span>
                      <span className="font-editorial text-2xl text-[#F3E6D8] group-hover:text-[#C68642] transition-colors block">
                        {proj.title}
                      </span>
                      <span className="text-xs text-[#C9B19B] truncate block">
                        {proj.category}
                      </span>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#C9B19B] group-hover:text-[#C68642] shrink-0 transition-transform group-hover:translate-x-0.5"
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
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 pb-10 border-b border-[#F3E6D8]/14">
            <div className="space-y-3 max-w-2xl">
              <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]">
                01. Selected Works
              </p>
              <h2 className="font-editorial text-4xl sm:text-5xl text-[#F3E6D8] leading-[1.08] editorial-balance">
                Products & platforms built for real use.
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter projects by status"
              className="inline-flex items-center gap-1 bg-[#2A1C13] p-1 border border-[#F3E6D8]/14 self-start md:self-auto"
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
                      isActive ? 'text-[#1F140E] font-semibold' : 'text-[#C9B19B] hover:text-[#F3E6D8]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="home-work-filter"
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute inset-0 bg-[#C68642]"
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
          <div className="mt-20 pt-14 border-t border-[#F3E6D8]/14">
            <ProjectFilmStrip />
          </div>
        </Reveal>
      </section>

      {/* 4. STUDIO INTRODUCTION */}
      <section className="border-y border-[#F3E6D8]/12 bg-[#2A1C13]/65">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
            <div className="lg:col-span-4 space-y-3">
              <Reveal>
                <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]">
                  02. Studio Philosophy
                </p>
                <p className="text-sm text-[#C9B19B] pt-2 leading-relaxed">
                  Independent practice led by {studioConfig.principalName}, uniting interface craft
                  and full-stack systems.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-8 space-y-8">
              <Reveal variant="mask">
                <h2 className="font-editorial text-4xl sm:text-5xl lg:text-6xl text-[#F3E6D8] leading-[1.08] editorial-balance">
                  Digital, with a human point of view.
                </h2>
              </Reveal>

              <Reveal delay={0.08}>
                <p className="text-base sm:text-lg text-[#C9B19B] leading-[1.7] max-w-2xl">
                  We bring ideas to life through considered design and purposeful development. From
                  the first sketch to the final interaction, every detail has a reason to be there.
                </p>
              </Reveal>

              <Reveal delay={0.12}>
                <div className="pt-2">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#F3E6D8] hover:text-[#C68642] transition-colors"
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

      {/* 5. SERVICES & PRICE LIST PREVIEW + PROJECT QUIZ */}
      <section className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28 space-y-20">
        <div>
          <Reveal>
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-10 border-b border-[#F3E6D8]/14">
              <div className="space-y-3">
                <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]">
                  03. Capabilities & Price Guide
                </p>
                <h2 className="font-editorial text-4xl sm:text-5xl text-[#F3E6D8] leading-[1.08]">
                  Disciplines & Recommended Starting Prices
                </h2>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#F3E6D8] hover:text-[#C68642] transition-colors whitespace-nowrap shrink-0"
              >
                <span>View full price list & breakdown</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>

          <div className="divide-y divide-[#F3E6D8]/12">
            {servicesData.map((service, idx) => (
              <Reveal key={service.id} delay={idx * 0.05}>
                <div className="py-8 lg:py-10 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start group">
                  <div className="lg:col-span-4 flex items-baseline gap-4">
                    <span className="font-index text-xs text-[#C9B19B]">{service.index}</span>
                    <h3 className="font-editorial text-3xl sm:text-4xl text-[#F3E6D8] group-hover:text-[#C68642] transition-colors">
                      {service.title}
                    </h3>
                  </div>
                  <div className="lg:col-span-5">
                    <p className="text-sm sm:text-base text-[#C9B19B] leading-relaxed">
                      {service.summary}
                    </p>
                  </div>
                  <div className="lg:col-span-3 flex flex-col gap-1.5 text-xs text-[#F3E6D8]">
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
            <div className="mt-8 border border-[#F3E6D8]/14 bg-[#2A1C13]/75 divide-y divide-[#F3E6D8]/12">
              {pricingTiers.map((tier) => (
                <div
                  key={tier.id}
                  className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4 items-center hover:bg-[#382519] transition-all duration-200 group"
                >
                  <div className="md:col-span-4 space-y-1 transition-transform duration-300 group-hover:translate-x-1">
                    <span className="font-index text-[11px] text-[#C9B19B] block">
                      {tier.index} · {tier.timeline}
                    </span>
                    <h4 className="font-editorial text-2xl sm:text-3xl text-[#F3E6D8]">
                      {tier.name}
                    </h4>
                  </div>
                  <div className="md:col-span-3">
                    <span className="font-index text-lg text-[#C68642] font-medium block">
                      {tier.priceDisplay}
                    </span>
                    <span className="text-xs text-[#C9B19B]">{tier.rangeSummary}</span>
                  </div>
                  <div className="md:col-span-3 text-xs text-[#C9B19B] leading-relaxed">
                    {tier.idealFor}
                  </div>
                  <div className="md:col-span-2 flex md:justify-end">
                    <Link
                      to={`/book?tier=${tier.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.06em] text-[#F3E6D8] hover:text-[#C68642] transition-colors whitespace-nowrap"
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

      {/* 6. CONTACT CTA */}
      <section className="border-t border-[#F3E6D8]/14 bg-[#2A1C13]">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-20 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end">
            <div className="lg:col-span-8 space-y-6">
              <Reveal>
                <p className="font-index text-[11px] tracking-[0.14em] uppercase text-[#C68642]">
                  04. Start a Conversation
                </p>
              </Reveal>
              <Reveal variant="mask" delay={0.05}>
                <h2 className="font-editorial text-5xl sm:text-6xl lg:text-7xl leading-[1.02] editorial-balance text-[#F3E6D8]">
                  Let’s make something{' '}
                  <span className="italic text-[#C68642] font-normal">matter</span>.
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="text-base text-[#C9B19B] max-w-xl leading-relaxed">
                  Ready to build a website, salon or club booking platform, or custom web app? Book
                  a build slot directly or start a quick call on WhatsApp.
                </p>
              </Reveal>
            </div>

            <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2.5 px-7 py-4 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors duration-200 whitespace-nowrap shrink-0"
              >
                <span>Book a Build Slot</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <a
                href={studioConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-index text-[#F3E6D8] hover:text-[#C68642] underline underline-offset-4 transition-colors"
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
