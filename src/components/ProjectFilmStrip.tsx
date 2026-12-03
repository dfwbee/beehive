import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { useProjects } from '../context/ProjectsContext';

export function ProjectFilmStrip() {
  const { projects } = useProjects();
  const trackRef = useRef<HTMLDivElement>(null);

  const scrollByStep = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.78, 560);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="font-index text-[11px] uppercase tracking-[0.14em] text-[#C68642]">
            Horizontal Film Strip · Live Screenshots
          </p>
          <p className="text-sm text-[#C9B19B]">
            Scroll sideways or use arrows to inspect each build frame by frame.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            aria-label="Scroll film strip left"
            className="w-10 h-10 border border-[#F3E6D8]/20 text-[#F3E6D8] hover:border-[#C68642] hover:bg-[#2A1C13] transition-colors inline-flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByStep(1)}
            aria-label="Scroll film strip right"
            className="w-10 h-10 border border-[#F3E6D8]/20 text-[#F3E6D8] hover:border-[#C68642] hover:bg-[#2A1C13] transition-colors inline-flex items-center justify-center cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Horizontal Film Strip Track */}
      <div
        ref={trackRef}
        className="film-strip-scroll flex gap-6 overflow-x-auto pb-5 snap-x snap-mandatory scroll-smooth"
      >
        {projects.map((project) => (
          <article
            key={project.id}
            className="snap-start shrink-0 w-[84vw] sm:w-[440px] lg:w-[500px] border border-[#F3E6D8]/14 bg-[#2A1C13]/85 p-4 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] font-index text-[#C9B19B] pb-3">
                <span>
                  FRAME {project.index} · {project.year}
                </span>
                <span className={project.status === 'live' ? 'text-[#C68642]' : 'text-[#D99B58]'}>
                  {project.statusLabel.toUpperCase()}
                </span>
              </div>

              <Link
                to={`/work/${project.slug}`}
                className="block overflow-hidden aspect-[16/10] bg-[#1F140E] border border-[#F3E6D8]/12"
              >
                <img
                  src={project.heroImage}
                  alt={project.heroImageAlt}
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>

              <div className="pt-4 space-y-1.5">
                <h3 className="font-editorial text-2xl text-[#F3E6D8]">{project.title}</h3>
                <p className="text-xs text-[#C9B19B]">{project.category}</p>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#F3E6D8]/10 flex items-center justify-between text-xs">
              <Link
                to={`/work/${project.slug}`}
                className="inline-flex items-center gap-1.5 uppercase tracking-[0.06em] text-[#F3E6D8] hover:text-[#C68642] transition-colors"
              >
                <span>Case Study</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 uppercase tracking-[0.06em] text-[#C9B19B] hover:text-[#F3E6D8] transition-colors"
                >
                  <span>Live Site</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-index text-[11px] text-[#D99B58]">In Development</span>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
