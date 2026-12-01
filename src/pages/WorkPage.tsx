import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { type ProjectStatus } from '../data/projects';
import { useProjects } from '../context/ProjectsContext';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ProjectCard } from '../components/ProjectCard';
import { Reveal } from '../components/Reveal';

type FilterMode = 'all' | ProjectStatus;
type ViewMode = 'grid' | 'index';

export function WorkPage() {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const { projects } = useProjects();

  useDocumentMeta({
    title: `Selected Work — ${studioConfig.name}`,
    description:
      'Explore live web applications, brand websites, booking platforms, and active digital product builds by BEE HIVE.',
  });

  const filteredProjects =
    filter === 'all' ? projects : projects.filter((p) => p.status === filter);

  const liveCount = projects.filter((p) => p.status === 'live').length;
  const devCount = projects.filter((p) => p.status === 'in-development').length;
  const totalPadded = String(projects.length).padStart(2, '0');

  return (
    <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20 lg:py-24">
      {/* Page Header */}
      <header className="space-y-6 pb-12 border-b border-[#242522]/12">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="font-index text-[11px] tracking-[0.14em] uppercase text-[#6A745C]"
        >
          Portfolio Archive · 01 — {totalPadded}
        </motion.p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 font-editorial text-5xl sm:text-6xl lg:text-7xl text-[#242522] leading-[1.03] editorial-balance"
          >
            Selected work built with{' '}
            <span className="italic text-[#6A745C] font-normal">precision</span>.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 text-sm sm:text-base text-[#66635B] leading-relaxed"
          >
            {liveCount} live production platforms and {devCount} upcoming digital products currently
            in active engineering.
          </motion.p>
        </div>

        {/* Filter & View Toolbar */}
        <div className="pt-6 flex flex-wrap items-center justify-between gap-4">
          <div
            role="group"
            aria-label="Filter projects by status"
            className="inline-flex items-center gap-1 bg-[#EAE3D5] p-1 border border-[#242522]/12"
          >
            {(
              [
                { id: 'all', label: `All work (${projects.length})` },
                { id: 'live', label: `Live (${liveCount})` },
                { id: 'in-development', label: `In development (${devCount})` },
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
                      layoutId="work-page-filter"
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                      className="absolute inset-0 bg-[#242522]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div
            role="group"
            aria-label="Switch layout mode"
            className="inline-flex items-center gap-1 bg-[#EAE3D5] p-1 border border-[#242522]/12"
          >
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-[#242522] text-[#F3EFE6]'
                  : 'text-[#66635B] hover:text-[#242522]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Editorial</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('index')}
              aria-pressed={viewMode === 'index'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                viewMode === 'index'
                  ? 'bg-[#242522] text-[#F3EFE6]'
                  : 'text-[#66635B] hover:text-[#242522]'
              }`}
            >
              <List className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Index</span>
            </button>
          </div>
        </div>
      </header>

      {/* Projects View */}
      <AnimatePresence mode="wait">
        {viewMode === 'grid' ? (
          <motion.div
            key={`grid-${filter}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-12 grid grid-cols-1 md:grid-cols-12 gap-x-8 gap-y-16"
          >
            {filteredProjects.map((project, idx) => (
              <div
                key={project.id}
                className={
                  filter === 'all' && (idx === 0 || idx === 3)
                    ? 'md:col-span-7'
                    : filter === 'all' && (idx === 1 || idx === 2)
                    ? 'md:col-span-5'
                    : 'md:col-span-6'
                }
              >
                <ProjectCard
                  project={project}
                  featured={filter === 'all' && (idx === 0 || idx === 3)}
                  indexDelay={idx * 0.04}
                />
              </div>
            ))}
          </motion.div>
        ) : (
          <motion.div
            key={`index-${filter}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 divide-y divide-[#242522]/12 border-b border-[#242522]/12"
          >
            {filteredProjects.map((project) => (
              <div
                key={project.id}
                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-center hover:bg-[#EAE3D5]/65 px-3 transition-colors"
              >
                <div className="md:col-span-1 font-index text-xs text-[#66635B]">
                  {project.index}
                </div>
                <div className="md:col-span-4">
                  <Link
                    to={`/work/${project.slug}`}
                    className="font-editorial text-2xl sm:text-3xl text-[#242522] hover:text-[#6A745C] transition-colors"
                  >
                    {project.title}
                  </Link>
                </div>
                <div className="md:col-span-3 text-sm text-[#66635B]">{project.category}</div>
                <div
                  className={`md:col-span-2 font-index text-xs uppercase tracking-[0.08em] ${
                    project.status === 'live' ? 'text-[#6A745C]' : 'text-[#8A7148]'
                  }`}
                >
                  {project.statusLabel}
                </div>
                <div className="md:col-span-2 flex items-center md:justify-end gap-4 text-xs font-medium uppercase tracking-[0.06em]">
                  <Link
                    to={`/work/${project.slug}`}
                    className="inline-flex items-center gap-1 text-[#242522] hover:text-[#6A745C]"
                  >
                    <span>Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Visit ${project.title} live website`}
                      className="inline-flex items-center gap-1 text-[#66635B] hover:text-[#242522]"
                    >
                      <span>Live</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Enquiry CTA */}
      <Reveal delay={0.1}>
        <section className="mt-24 pt-12 border-t border-[#242522]/12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#242522]">
              Planning a website or product build?
            </h2>
            <p className="text-sm text-[#66635B]">
              Review starting packages, reserve a kickoff slot, or start an enquiry.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              to="/book"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#242522] text-[#F3EFE6] hover:bg-[#6A745C] transition-colors whitespace-nowrap"
            >
              <span>Book a Build</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-medium tracking-[0.08em] uppercase border border-[#242522]/25 text-[#242522] hover:bg-[#EAE3D5] transition-colors whitespace-nowrap"
            >
              <span>Start an Enquiry</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
