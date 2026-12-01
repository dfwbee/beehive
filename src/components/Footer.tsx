import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { studioConfig } from '../config/studio';
import { useProjects } from '../context/ProjectsContext';

export function Footer() {
  const { projects } = useProjects();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[#242522]/12 bg-[#EAE3D5] text-[#242522]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pb-14 border-b border-[#242522]/12">
          {/* Studio Identity */}
          <div className="md:col-span-5 space-y-5">
            <Link
              to="/"
              className="inline-block font-architectural text-lg font-semibold tracking-[0.18em] uppercase text-[#242522]"
            >
              {studioConfig.name}
            </Link>
            <p className="font-editorial text-2xl sm:text-3xl leading-[1.2] text-[#242522] max-w-md editorial-balance">
              Thoughtful websites and full-stack digital products engineered with{' '}
              <span className="italic text-[#6A745C]">intent</span>.
            </p>
            <p className="text-sm text-[#66635B] max-w-sm leading-relaxed">
              {studioConfig.principalName} · {studioConfig.location}.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-index text-xs tracking-[0.12em] uppercase text-[#66635B]">Studio</h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="editorial-link text-[#242522]">
                  Home
                </Link>
              </li>
              {studioConfig.navLinks.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="editorial-link text-[#242522]">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/admin" className="editorial-link text-[#6A745C] font-medium">
                  Studio Admin
                </Link>
              </li>
            </ul>
          </div>

          {/* Selected Case Studies */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-index text-xs tracking-[0.12em] uppercase text-[#66635B]">
              Selected Work
            </h3>
            <ul className="space-y-2.5 text-sm">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link to={`/work/${project.slug}`} className="editorial-link text-[#242522]">
                    {project.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Contact & Payment Info */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-index text-xs tracking-[0.12em] uppercase text-[#66635B]">
              Direct Contact
            </h3>
            <div className="space-y-2.5 text-sm">
              <div>
                <a
                  href={`mailto:${studioConfig.email}`}
                  className="editorial-link text-[#242522] break-all"
                >
                  {studioConfig.email}
                </a>
              </div>
              <div>
                <a
                  href={studioConfig.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#6A745C] hover:text-[#242522] font-medium transition-colors"
                >
                  <span>WhatsApp · {studioConfig.whatsappDisplay}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
              <div className="pt-2 text-xs text-[#66635B] leading-relaxed">
                <span className="block text-[#242522] font-medium">Manual Transfer</span>
                <span>
                  {studioConfig.bankTransfer.bankName} · {studioConfig.bankTransfer.accountNumber} ·{' '}
                  {studioConfig.bankTransfer.accountName}
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#66635B]">
              {studioConfig.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="editorial-link hover:text-[#242522]"
                >
                  {social.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#66635B]">
          <p>
            © {year} {studioConfig.legalName}. Built by {studioConfig.principalName}.
          </p>
          <p className="font-index">Design · Full-Stack Engineering · Digital Products</p>
        </div>
      </div>
    </footer>
  );
}
