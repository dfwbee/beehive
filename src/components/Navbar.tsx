import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { studioConfig } from '../config/studio';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-300 border-b ${
          scrolled
            ? 'bg-[#1F140E]/95 border-[#F3E6D8]/14 backdrop-blur-md'
            : 'bg-[#1F140E] border-[#F3E6D8]/10'
        }`}
      >
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            to="/"
            className="font-architectural text-base sm:text-lg font-semibold tracking-[0.18em] text-[#F3E6D8] uppercase whitespace-nowrap shrink-0"
          >
            {studioConfig.name}
          </Link>

          {/* Zone 2: 5 Concise Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#C9B19B]"
          >
            {studioConfig.navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `editorial-link py-1 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive ? 'text-[#F3E6D8]' : 'hover:text-[#F3E6D8]'
                  }`
                }
                data-active={
                  pathname === item.to || (item.to === '/work' && pathname.startsWith('/work/'))
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action CTA ("Book a Call" via WhatsApp) + Mobile Trigger */}
          <div className="flex items-center gap-3 shrink-0">
            <a
              href={studioConfig.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden md:inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold tracking-[0.06em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642] transition-colors duration-200 whitespace-nowrap shrink-0"
            >
              <span>Book a Call</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 border border-[#F3E6D8]/22 text-[#F3E6D8] hover:bg-[#2A1C13] transition-colors"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-navigation-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            animate={{ opacity: 1, clipPath: 'inset(0 0 0% 0)' }}
            exit={{ opacity: 0, clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 top-16 z-30 bg-[#1F140E] flex flex-col justify-between px-6 py-10 md:hidden overflow-y-auto"
          >
            <nav aria-label="Mobile links" className="flex flex-col border-t border-[#F3E6D8]/14">
              {[{ label: 'Home', to: '/' }, ...studioConfig.navLinks].map((item, idx) => (
                <motion.div
                  key={item.to}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 + idx * 0.04, duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-[#F3E6D8]/14"
                >
                  <Link
                    to={item.to}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center justify-between py-5 text-2xl font-editorial text-[#F3E6D8]"
                  >
                    <span>{item.label}</span>
                    <span className="font-index text-xs text-[#C9B19B]">0{idx + 1}</span>
                  </Link>
                </motion.div>
              ))}
            </nav>

            <div className="pt-8 space-y-6">
              <a
                href={studioConfig.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileOpen(false)}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 text-xs font-semibold tracking-[0.08em] uppercase bg-[#F3E6D8] text-[#1F140E] hover:bg-[#C68642]"
              >
                <span>Book a Call on WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>

              <div className="flex flex-col gap-1 text-xs text-[#C9B19B]">
                <span>{studioConfig.location}</span>
                <a
                  href={`mailto:${studioConfig.email}`}
                  className="text-[#F3E6D8] underline underline-offset-4"
                >
                  {studioConfig.email}
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
