import { useState } from 'react';
import type { ProjectItem } from '../data/projects';

interface ProjectArchitecturePreviewProps {
  project: ProjectItem;
}

const nailServices = [
  { id: 'short-gel', name: 'Classic Short Gel Set', duration: '60 min', price: 6500 },
  { id: 'long-nails', name: 'Long Sculpted Nails', duration: '90 min', price: 9000 },
  { id: 'chrome-ext', name: 'Acrylic Extensions + Chrome', duration: '110 min', price: 14500 },
];

export function ProjectArchitecturePreview({ project }: ProjectArchitecturePreviewProps) {
  const [selectedNailId, setSelectedNailId] = useState('long-nails');
  const activeService = nailServices.find((s) => s.id === selectedNailId) ?? nailServices[1];
  const depositAmount = Math.round(activeService.price * 0.3);
  const balanceDue = activeService.price - depositAmount;

  return (
    <div className="space-y-8">
      {/* Interactive Product Blueprint for Jojo Esthetiques */}
      {project.slug === 'jojo-esthetiques' && (
        <div className="border border-[#F3E6D8]/14 bg-[#2A1C13] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#F3E6D8]/12">
            <div>
              <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#C9B19B]">
                Interactive Prototype · Planned Deposit Logic
              </p>
              <h4 className="font-editorial text-2xl text-[#F3E6D8] mt-1">
                30% Deposit Calculation Preview
              </h4>
            </div>
            <span className="font-index text-xs text-[#C68642]">In Development</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-6">
            <div className="lg:col-span-7 space-y-2.5">
              <p className="text-xs text-[#C9B19B] mb-3">
                Select a service tier to preview how admin-controlled rates compute the required booking deposit:
              </p>
              {nailServices.map((service) => {
                const active = service.id === selectedNailId;
                return (
                  <button
                    key={service.id}
                    type="button"
                    onClick={() => setSelectedNailId(service.id)}
                    className={`w-full text-left px-4 py-3.5 border transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                      active
                        ? 'bg-[#C68642] text-[#1F140E] border-[#C68642]'
                        : 'bg-[#1F140E] text-[#F3E6D8] border-[#F3E6D8]/14 hover:border-[#C68642]/60'
                    }`}
                  >
                    <div>
                      <span className="text-sm font-medium block">{service.name}</span>
                      <span
                        className={`font-index text-xs ${
                          active ? 'text-[#1F140E]/80' : 'text-[#C9B19B]'
                        }`}
                      >
                        {service.duration}
                      </span>
                    </div>
                    <span className="font-index text-sm shrink-0">
                      ₦{service.price.toLocaleString()}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-5 bg-[#1F140E] border border-[#F3E6D8]/14 p-5 flex flex-col justify-between">
              <div className="space-y-4">
                <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#C9B19B]">
                  Booking Summary
                </p>
                <div className="space-y-2.5 text-sm border-b border-[#F3E6D8]/12 pb-4">
                  <div className="flex justify-between">
                    <span className="text-[#C9B19B]">Selected Service</span>
                    <span className="text-[#F3E6D8] font-medium">{activeService.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#C9B19B]">Admin Service Rate</span>
                    <span className="font-index text-[#F3E6D8]">
                      ₦{activeService.price.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between text-[#C68642] font-semibold">
                    <span>Required 30% Deposit</span>
                    <span className="font-index">₦{depositAmount.toLocaleString()}</span>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-[#C9B19B]">
                  <span>Balance Due at Studio</span>
                  <span className="font-index text-[#F3E6D8]">₦{balanceDue.toLocaleString()}</span>
                </div>
              </div>

              <p className="text-[11px] text-[#C9B19B] pt-4 mt-4 border-t border-[#F3E6D8]/12">
                Email and WhatsApp booking alerts trigger once deposit confirmation is finalized.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Brand Identity & Atelier System for OMÉRA */}
      {project.slug === 'omera' && (
        <div className="border border-[#F3E6D8]/14 bg-[#2A1C13] p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-[#F3E6D8]/12">
            <div>
              <p className="font-index text-[11px] uppercase tracking-[0.12em] text-[#C9B19B]">
                Identity System · Pink, Cream & Forest Green
              </p>
              <h4 className="font-editorial text-2xl text-[#F3E6D8] mt-1">
                OMÉRA Bespoke Atelier Architecture (In Development)
              </h4>
            </div>
            <span className="font-index text-xs text-[#C68642]">Concept & Schema</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
            <div className="p-5 bg-[#E8BFC4] text-[#1A1A18] space-y-2">
              <span className="font-index text-[11px] uppercase tracking-[0.1em] text-[#1A1A18]/75">
                Palette · Rose Pink
              </span>
              <p className="font-editorial text-xl">Editorial Collections</p>
              <p className="text-xs text-[#1A1A18]/80 leading-relaxed">
                Homepage storytelling, seasonal lookbook spreads, and garment detail views.
              </p>
            </div>
            <div className="p-5 bg-[#F6F1E7] text-[#1A1A18] space-y-2 border border-[#F3E6D8]/12">
              <span className="font-index text-[11px] uppercase tracking-[0.1em] text-[#1A1A18]/70">
                Palette · Warm Cream
              </span>
              <p className="font-editorial text-xl">Client Measurements</p>
              <p className="text-xs text-[#1A1A18]/75 leading-relaxed">
                Planned private profiles storing bespoke sizing, fitting notes, and consultation dates.
              </p>
            </div>
            <div className="p-5 bg-[#1B3A2B] text-[#F6F1E7] space-y-2">
              <span className="font-index text-[11px] uppercase tracking-[0.1em] text-[#E8BFC4]">
                Palette · Forest Green
              </span>
              <p className="font-editorial text-xl">QR & AI Studio</p>
              <p className="text-xs text-[#F6F1E7]/85 leading-relaxed">
                Planned AI-assisted design ideation paired with client-specific QR fitting passes.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Structured Architectural Breakdown Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {project.visualBreakdown.map((screen) => (
          <div
            key={screen.label}
            className="border border-[#F3E6D8]/14 bg-[#2A1C13]/85 p-6 space-y-4"
          >
            <div className="space-y-1">
              <h4 className="font-editorial text-2xl text-[#F3E6D8]">{screen.label}</h4>
              <p className="text-xs text-[#C9B19B] leading-relaxed">{screen.caption}</p>
            </div>
            <ul className="space-y-2.5 border-t border-[#F3E6D8]/12 pt-4">
              {screen.items.map((item) => (
                <li key={item} className="font-index text-xs text-[#F3E6D8] leading-relaxed">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
