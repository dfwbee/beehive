import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { ParallaxFrame } from './ParallaxFrame';

interface ProjectCardProps {
  project: ProjectItem;
  featured?: boolean;
  indexDelay?: number;
  cursorTag?: 'view';
}

export function ProjectCard({
  project,
  featured = false,
  indexDelay = 0,
  cursorTag,
}: ProjectCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.55, delay: indexDelay, ease: [0.22, 1, 0.36, 1] }}
      className="group flex flex-col justify-between border-t border-[#F3E6D8]/14 pt-5"
    >
      <div>
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-4 text-xs text-[#C9B19B] mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-index text-[#F3E6D8] shrink-0">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.category}</span>
          </div>
          <span
            className={`font-index text-[11px] uppercase tracking-[0.1em] shrink-0 ${
              project.status === 'live' ? 'text-[#C68642]' : 'text-[#D99B58]'
            }`}
          >
            {project.statusLabel}
          </span>
        </div>

        {/* Clickable Live Screenshot Frame */}
        <Link to={`/work/${project.slug}`} data-cursor={cursorTag} className="block relative">
          <ParallaxFrame
            src={project.heroImage}
            alt={project.heroImageAlt}
            title={project.title}
            aspectClass={featured ? 'aspect-[16/9]' : 'aspect-[16/10]'}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 bg-[#1F140E]/92 text-[#F3E6D8] px-3 py-1.5 text-[11px] font-index tracking-[0.08em] uppercase opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 border border-[#F3E6D8]/22"
          >
            Case Study →
          </span>
        </Link>

        {/* Title & Summary */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-baseline justify-between gap-4">
            <h3
              className={`font-editorial text-[#F3E6D8] leading-[1.1] ${
                featured ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              <Link
                to={`/work/${project.slug}`}
                data-cursor={cursorTag}
                className="hover:text-[#C68642] transition-colors"
              >
                {project.title}
              </Link>
            </h3>
            <span className="font-index text-xs text-[#C9B19B] shrink-0">{project.year}</span>
          </div>

          <p className="text-sm text-[#C9B19B] leading-relaxed max-w-xl">
            {project.shortDescription}
          </p>
        </div>
      </div>

      {/* Action Links */}
      <div className="mt-6 pt-4 border-t border-[#F3E6D8]/10 flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`/work/${project.slug}`}
          data-cursor={cursorTag}
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] uppercase text-[#F3E6D8] hover:text-[#C68642] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View case study</span>
          <ArrowRight
            className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        {project.liveUrl ? (
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#C9B19B] hover:text-[#F3E6D8] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View project</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="font-index text-[11px] uppercase tracking-[0.08em] text-[#D99B58]">
            Active Build · Preview
          </span>
        )}
      </div>
    </motion.article>
  );
}
