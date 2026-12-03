import { Link, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjects } from '../context/ProjectsContext';
import { studioConfig } from '../config/studio';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { ParallaxFrame } from '../components/ParallaxFrame';
import { ProjectArchitecturePreview } from '../components/ProjectArchitecturePreview';
import { Reveal } from '../components/Reveal';

export function CaseStudyPage() {
  const { slug } = useParams<{ slug: string }>();
  const { getProjectBySlug, getAdjacentProjects } = useProjects();
  const project = getProjectBySlug(slug);
  const { prev, next } = slug ? getAdjacentProjects(slug) : { prev: null, next: null };

  useDocumentMeta({
    title: project ? `${project.title} — Case Study` : 'Case Study Not Found',
    description: project
      ? project.shortDescription
      : `Case study not found in ${studioConfig.name} portfolio.`,
  });

  if (!project) {
    return (
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-28 text-center space-y-6">
        <p className="font-index text-xs uppercase tracking-[0.14em] text-[#C68642]">
          Case Study Unavailable
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#F3E6D8]">
          We couldn’t find that project.
        </h1>
        <p className="text-sm text-[#C9B19B] max-w-md mx-auto">
          The requested case study may have moved or does not exist in the current archive.
        </p>
        <div className="pt-2">
          <Link
            to="/work"
            className="inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to all work</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <article className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
      {/* Breadcrumb Back Navigation */}
      <div className="mb-10">
        <Link
          to="/work"
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.08em] uppercase text-[#C9B19B] hover:text-[#F3E6D8] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>All selected work</span>
        </Link>
      </div>

      {/* Title, Category, Status */}
      <header className="space-y-8 pb-12 border-b border-[#F3E6D8]/12">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#C9B19B]">
          <span className="font-index text-[#F3E6D8]">{project.index}</span>
          <span aria-hidden="true">·</span>
          <span>{project.category}</span>
          <span aria-hidden="true">·</span>
          <span
            className={`font-index uppercase tracking-[0.1em] ${
              project.status === 'live' ? 'text-[#C68642]' : 'text-[#D99B58]'
            }`}
          >
            {project.statusLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-index">{project.locationOrDomain}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 font-editorial text-5xl sm:text-6xl lg:text-7xl text-[#F3E6D8] leading-[1.02] editorial-balance"
          >
            {project.title}
          </motion.h1>

          <div className="lg:col-span-4 flex lg:justify-end">
            {project.liveUrl ? (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Visit live website</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <div className="border border-[#F3E6D8]/15 bg-[#2A1C13]/85 px-5 py-3 text-xs text-[#C9B19B]">
                <span className="font-index uppercase tracking-[0.08em] text-[#D99B58] block">
                  In Development
                </span>
                <span>Public launch URL not yet published</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Hero Screenshot */}
      <section className="py-10 sm:py-12">
        <ParallaxFrame
          src={project.heroImage}
          alt={project.heroImageAlt}
          title={project.title}
          aspectClass="aspect-[16/9]"
          priority
        />
      </section>

      {/* Project Overview + Problem / Business Need */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 py-12 border-t border-[#F3E6D8]/12">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              01. Project Overview
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-8 space-y-10">
          <Reveal>
            <p className="font-editorial text-2xl sm:text-3xl text-[#F3E6D8] leading-[1.35]">
              {project.overview}
            </p>
          </Reveal>

          <Reveal delay={0.05}>
            <div className="border-t border-[#F3E6D8]/10 pt-8 space-y-3">
              <h3 className="font-index text-xs tracking-[0.12em] uppercase text-[#C9B19B]">
                The Problem & Business Need
              </h3>
              <p className="text-base text-[#C9B19B] leading-[1.7] max-w-2xl">
                {project.problem}
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Objectives & Role */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 py-12 border-t border-[#F3E6D8]/12">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              02. Objectives & Role
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <Reveal>
            <div className="space-y-4">
              <h3 className="font-editorial text-2xl text-[#F3E6D8]">Project Objectives</h3>
              <ul className="space-y-3 border-t border-[#F3E6D8]/10 pt-4">
                {project.objectives.map((objective, idx) => (
                  <li key={objective} className="flex gap-3 text-sm text-[#C9B19B] leading-relaxed">
                    <span className="font-index text-xs text-[#C68642] pt-0.5 shrink-0">
                      0{idx + 1}
                    </span>
                    <span>{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          <Reveal delay={0.06}>
            <div className="space-y-4">
              <h3 className="font-editorial text-2xl text-[#F3E6D8]">Role & Responsibilities</h3>
              <ul className="space-y-3 border-t border-[#F3E6D8]/10 pt-4">
                {project.role.map((item) => (
                  <li key={item} className="flex gap-3 text-sm text-[#C9B19B] leading-relaxed">
                    <span className="text-[#C68642] shrink-0" aria-hidden="true">
                      —
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Design Approach, Development Approach, Technologies Used */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 py-12 border-t border-[#F3E6D8]/12">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              03. Craft & Architecture
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-8 space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <Reveal>
              <div className="space-y-3">
                <h3 className="font-editorial text-2xl text-[#F3E6D8]">Design Approach</h3>
                <p className="text-sm sm:text-base text-[#C9B19B] leading-[1.7]">
                  {project.designApproach}
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="space-y-3">
                <h3 className="font-editorial text-2xl text-[#F3E6D8]">Development Approach</h3>
                <p className="text-sm sm:text-base text-[#C9B19B] leading-[1.7]">
                  {project.developmentApproach}
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <div className="border-t border-[#F3E6D8]/10 pt-8 space-y-4">
              <h3 className="font-index text-xs tracking-[0.12em] uppercase text-[#C9B19B]">
                Technologies Used
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 border-t border-l border-[#F3E6D8]/12">
                {project.technologies.map((tech) => (
                  <div
                    key={tech}
                    className="border-r border-b border-[#F3E6D8]/12 bg-[#2A1C13]/75 px-4 py-3 text-sm text-[#F3E6D8]"
                  >
                    {tech}
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Functional Scope */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 py-12 border-t border-[#F3E6D8]/12">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              04. Functional Scope
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-8 space-y-10">
          <Reveal>
            <div className="space-y-4">
              <h3 className="font-editorial text-2xl text-[#F3E6D8]">
                {project.status === 'live'
                  ? 'Implemented Live Features'
                  : 'Completed Architecture & Foundations'}
              </h3>
              <ul className="divide-y divide-[#F3E6D8]/10 border-y border-[#F3E6D8]/10">
                {project.implementedFeatures.map((feature) => (
                  <li key={feature} className="py-3.5 text-sm sm:text-base text-[#F3E6D8] flex gap-3">
                    <span className="font-index text-xs text-[#C68642] pt-1 shrink-0">✓</span>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {project.plannedFeatures && project.plannedFeatures.length > 0 && (
            <Reveal delay={0.06}>
              <div className="space-y-4 bg-[#2A1C13]/85 border border-[#F3E6D8]/12 p-6">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-editorial text-2xl text-[#F3E6D8]">
                    Planned Features (Not Yet Operational)
                  </h3>
                  <span className="font-index text-[11px] uppercase tracking-[0.1em] text-[#D99B58]">
                    In Development
                  </span>
                </div>
                <ul className="space-y-2.5 pt-2">
                  {project.plannedFeatures.map((planned) => (
                    <li key={planned} className="text-sm text-[#C9B19B] flex gap-3">
                      <span className="font-index text-xs text-[#D99B58] pt-0.5 shrink-0">◇</span>
                      <span>{planned}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          )}
        </div>
      </section>

      {/* Visual Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 py-12 border-t border-[#F3E6D8]/12">
        <div className="lg:col-span-4">
          <Reveal>
            <h2 className="font-index text-xs tracking-[0.14em] uppercase text-[#C68642]">
              05. Visual Breakdown
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-8">
          <Reveal>
            <ProjectArchitecturePreview project={project} />
          </Reveal>
        </div>
      </section>

      {/* Bottom Live Link + Previous / Next Project Navigation */}
      <section className="mt-8 pt-12 border-t border-[#F3E6D8]/14 space-y-12">
        {project.liveUrl && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#2A1C13] border border-[#F3E6D8]/14 p-6 sm:p-8">
            <div>
              <p className="font-index text-xs uppercase tracking-[0.12em] text-[#C68642]">
                Live Deployment
              </p>
              <p className="font-editorial text-2xl text-[#F3E6D8] mt-1">
                Inspect {project.title} in production
              </p>
            </div>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3.5 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Open {project.title}</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
        )}

        <nav
          aria-label="Adjacent project navigation"
          className="grid grid-cols-1 sm:grid-cols-2 border border-[#F3E6D8]/14 divide-y sm:divide-y-0 sm:divide-x divide-[#F3E6D8]/14"
        >
          {prev && (
            <Link
              to={`/work/${prev.slug}`}
              className="group p-6 sm:p-8 flex flex-col justify-between gap-4 hover:bg-[#2A1C13]/85 transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-index text-xs uppercase tracking-[0.1em] text-[#C9B19B]">
                <ArrowLeft
                  className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1"
                  aria-hidden="true"
                />
                <span>Previous Project · {prev.index}</span>
              </span>
              <span className="font-editorial text-3xl text-[#F3E6D8] group-hover:text-[#C68642] transition-colors">
                {prev.title}
              </span>
            </Link>
          )}

          {next && (
            <Link
              to={`/work/${next.slug}`}
              className="group p-6 sm:p-8 flex flex-col justify-between sm:items-end text-left sm:text-right gap-4 hover:bg-[#2A1C13]/85 transition-colors"
            >
              <span className="inline-flex items-center gap-2 font-index text-xs uppercase tracking-[0.1em] text-[#C9B19B]">
                <span>Next Project · {next.index}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
              <span className="font-editorial text-3xl text-[#F3E6D8] group-hover:text-[#C68642] transition-colors">
                {next.title}
              </span>
            </Link>
          )}
        </nav>
      </section>
    </article>
  );
}
