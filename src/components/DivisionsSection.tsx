import { ArrowUpRight } from 'lucide-react';
import { DIVISIONS } from '../data/clubSeed';
import type { FleetMember, TeamId } from '../types/club';

interface DivisionsSectionProps {
  members: FleetMember[];
  onSelectTeam: (teamId: TeamId) => void;
}

export function DivisionsSection({ members, onSelectTeam }: DivisionsSectionProps) {
  return (
    <section id="divisions" className="bg-[#0E1117] border-t border-white/10 py-24 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-[0.16em] text-[#1D7BE8] mb-3">
            02. Teams &amp; Council
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#E6EAF0] leading-[1.02] balance-text">
            Four squads driving every ASME build.
          </h2>
          <p className="mt-4 text-[15px] text-[#98A2B3] leading-relaxed">
            Hover any team card to expand it, and click through to view the Hall of Fame photo gallery for each squad.
          </p>
        </div>

        {/* Clean 4-Team Grid: Hover enlarges card & zooms image, click opens dedicated team page */}
        <div className="grid md:grid-cols-2 gap-7">
          {DIVISIONS.map((div) => {
            const rosterCount = members.filter((m) => m.division === div.id).length;
            return (
              <button
                key={div.id}
                type="button"
                onClick={() => onSelectTeam(div.id)}
                className="text-left bg-[#12161D] border border-white/10 rounded-[4px] overflow-hidden flex flex-col group cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.025] hover:border-[#1D7BE8]/70 hover:z-10 relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BE8]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0B0D11]">
                  <img
                    src={div.image}
                    alt={`${div.name} competing in ${div.competitions}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110"
                  />
                </div>

                <div className="p-6 flex flex-col flex-1 w-full">
                  <div className="flex items-center justify-between gap-4 text-xs text-[#98A2B3]">
                    <span>{div.shortTag}</span>
                    <span className="font-mono-tabular">{rosterCount} members</span>
                  </div>

                  <div className="mt-2 flex items-center justify-between gap-3">
                    <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-wide text-[#E6EAF0] group-hover:text-white transition-colors">
                      {div.name}
                    </h3>
                    <ArrowUpRight className="w-5 h-5 text-[#98A2B3] group-hover:text-[#1D7BE8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0" />
                  </div>

                  <p className="mt-2 text-sm text-[#98A2B3] leading-relaxed flex-1">
                    {div.summary}
                  </p>

                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 w-full">
                    <p className="text-xs text-[#98A2B3]">
                      {div.focusAreas.join(' · ')}
                    </p>
                    <span className="text-xs font-semibold text-[#1D7BE8] whitespace-nowrap shrink-0">
                      Open team page
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
