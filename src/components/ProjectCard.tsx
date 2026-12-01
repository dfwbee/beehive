import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ProjectItem } from '../data/projects';
import { ParallaxFrame } from './ParallaxFrame';

interface ProjectCardProps {
  project: ProjectItem;
  featured?: boolean;
  indexDelay?: number;
}

export function ProjectCard({ project, featured = false, indexDelay = 0 }: ProjectCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: indexDelay, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col justify-between border-t border-[#242522]/14 pt-5"
    >
      <div>
        {/* Clean unboxed metadata row */}
        <div className="flex items-center justify-between gap-4 text-xs text-[#66635B] mb-4">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-index text-[#242522] shrink-0">{project.index}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.category}</span>
          </div>
          <span
            className={`font-index text-[11px] uppercase tracking-[0.1em] shrink-0 ${
              project.status === 'live' ? 'text-[#6A745C]' : 'text-[#8A7148]'
            }`}
          >
            {project.statusLabel}
          </span>
        </div>

        {/* Clickable Live Screenshot Frame */}
        <Link to={`/work/${project.slug}`} className="block relative">
          <ParallaxFrame
            src={project.heroImage}
            alt={project.heroImageAlt}
            title={project.title}
            aspectClass={featured ? 'aspect-[16/9]' : 'aspect-[16/10]'}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-3 right-3 bg-[#F3EFE6]/95 text-[#242522] px-3 py-1.5 text-[11px] font-index tracking-[0.08em] uppercase opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 border border-[#242522]/15"
          >
            Case Study →
          </span>
        </Link>

        {/* Title & Summary */}
        <div className="mt-5 space-y-2.5">
          <div className="flex items-baseline justify-between gap-4">
            <h3
              className={`font-editorial text-[#242522] leading-[1.1] ${
                featured ? 'text-3xl sm:text-4xl' : 'text-2xl sm:text-3xl'
              }`}
            >
              <Link
                to={`/work/${project.slug}`}
                className="hover:text-[#6A745C] transition-colors"
              >
                {project.title}
              </Link>
            </h3>
            <span className="font-index text-xs text-[#66635B] shrink-0">{project.year}</span>
          </div>

          <p className="text-sm text-[#66635B] leading-relaxed max-w-xl">
            {project.shortDescription}
          </p>
        </div>
      </div>

      {/* Action Links */}
      <div className="mt-6 pt-4 border-t border-[#242522]/10 flex flex-wrap items-center justify-between gap-4">
        <Link
          to={`/work/${project.slug}`}
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] uppercase text-[#242522] hover:text-[#6A745C] transition-colors whitespace-nowrap shrink-0"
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
            className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.06em] uppercase text-[#66635B] hover:text-[#242522] transition-colors whitespace-nowrap shrink-0"
          >
            <span>View project</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        ) : (
          <span className="font-index text-[11px] uppercase tracking-[0.08em] text-[#8A7148]">
            Active Build · Preview
          </span>
        )}
      </div>
    </motion.article>
  );
}
