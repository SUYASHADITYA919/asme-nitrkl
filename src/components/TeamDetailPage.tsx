import { ArrowLeft, User } from 'lucide-react';
import { DIVISIONS } from '../data/clubSeed';
import type { FleetMember, TeamId } from '../types/club';

interface TeamDetailPageProps {
  teamId: TeamId;
  members: FleetMember[];
  onBack: () => void;
  onSelectTeam: (teamId: TeamId) => void;
}

export function TeamDetailPage({
  teamId,
  members,
  onBack,
  onSelectTeam,
}: TeamDetailPageProps) {
  const division = DIVISIONS.find((d) => d.id === teamId) ?? DIVISIONS[0];
  const teamMembers = members.filter((m) => m.division === division.id).slice(0, 7);

  return (
    <section className="min-h-screen bg-[#0B0D11] text-[#E6EAF0] pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact navigation bar: Back button + Team switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#E6EAF0] bg-[#12161D] border border-white/15 rounded-[4px] hover:border-white/40 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back
          </button>

          <div className="flex flex-wrap items-center gap-1 bg-[#12161D] border border-white/10 p-1 rounded-[4px]">
            {DIVISIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onSelectTeam(d.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  d.id === division.id
                    ? 'bg-[#1D7BE8] text-white'
                    : 'text-[#98A2B3] hover:text-[#E6EAF0]'
                }`}
              >
                {d.name.replace('Team ', '')}
              </button>
            ))}
          </div>
        </div>

        {/* Clean compact heading */}
        <div className="mb-8 pb-5 border-b border-white/10 flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#E6EAF0]">
            {division.name}
          </h1>
          <p className="font-mono-tabular text-xs text-[#98A2B3]">
            Hall of Fame · {teamMembers.length} members
          </p>
        </div>

        {/* Minimal Hall-of-Fame photo gallery: Photo box + Name + Designation only */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-5">
          {teamMembers.map((member) => (
            <figure
              key={member.id}
              className="group bg-[#12161D] border border-white/10 rounded-[4px] overflow-hidden transition-transform duration-200 hover:scale-[1.02] hover:border-[#1D7BE8]/60"
            >
              <div className="relative aspect-[4/5] w-full bg-[#161B24] border-b border-white/10 flex flex-col items-center justify-center p-4 overflow-hidden">
                {member.photo ? (
                  <img
                    src={member.photo}
                    alt={member.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center gap-2.5 text-[#64748B]">
                    <User className="w-10 h-10 stroke-[1.4]" aria-hidden="true" />
                    <span className="text-[11px] font-medium tracking-wide text-[#98A2B3]">
                      Photo to be added
                    </span>
                  </div>
                )}
              </div>

              <figcaption className="px-3.5 py-3 text-center">
                <p className="text-sm font-semibold text-[#E6EAF0] leading-snug">
                  {member.name}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[#1D7BE8] leading-snug">
                  {member.role}
                </p>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
