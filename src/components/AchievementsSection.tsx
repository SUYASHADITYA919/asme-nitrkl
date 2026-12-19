import { useMemo, useState } from 'react';
import type { AchievementItem, AchievementOutcome, TeamId } from '../types/club';

interface AchievementsSectionProps {
  achievements: AchievementItem[];
}

const OUTCOME_FILTERS: ('All' | AchievementOutcome)[] = [
  'All',
  'Win',
  'Milestone',
  'Debut',
  'Lesson',
];

const TEAM_LABELS: Record<TeamId, string> = {
  bluestreak: 'Team BlueStreak',
  blueprint: 'Team BluePrint',
  bluebird: 'Team BlueBird',
  core: 'Core Team',
};

export function AchievementsSection({ achievements }: AchievementsSectionProps) {
  const [filter, setFilter] = useState<'All' | AchievementOutcome>('All');

  const filtered = useMemo(() => {
    const sorted = [...achievements].sort((a, b) => b.year - a.year);
    if (filter === 'All') return sorted;
    return sorted.filter((a) => a.outcome === filter);
  }, [achievements, filter]);

  const winsCount = achievements.filter((a) => a.outcome === 'Win').length;
  const lessonsCount = achievements.filter((a) => a.outcome === 'Lesson').length;

  return (
    <section id="achievements" className="bg-[#0B0D11] border-t border-white/10 py-24 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-[0.16em] text-[#1D7BE8] mb-3">
              07. Successes &amp; Lessons
            </p>
            <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#E6EAF0] leading-[1.02] balance-text">
              Record of podiums, first entries, and engineering fixes.
            </h2>
            <p className="mt-3 text-sm text-[#98A2B3] leading-relaxed">
              We won Gold at XRC, delivered victorious EHPVC runs, refined IAM3D hardware, and are stepping into SDC for the first time. Failed tests stay in the ledger right beside the trophies.
            </p>
          </div>

          <div className="flex items-center gap-8 border-t lg:border-t-0 pt-4 lg:pt-0 border-white/10 shrink-0">
            <div>
              <p className="font-mono-tabular text-2xl font-medium text-[#D99B26]">{winsCount}</p>
              <p className="text-xs text-[#98A2B3]">Recorded wins</p>
            </div>
            <div>
              <p className="font-mono-tabular text-2xl font-medium text-[#E6EAF0]">{lessonsCount}</p>
              <p className="text-xs text-[#98A2B3]">Logged pivots</p>
            </div>
          </div>
        </div>

        {/* Filter bar */}
        <div className="mb-6 flex flex-wrap items-center gap-1 bg-[#12161D] border border-white/10 p-1 rounded-[4px] w-fit">
          {OUTCOME_FILTERS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-[3px] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === cat
                  ? 'bg-[#1D7BE8] text-white'
                  : 'text-[#98A2B3] hover:text-[#E6EAF0]'
              }`}
            >
              {cat === 'All' ? 'All Records' : cat}
            </button>
          ))}
        </div>

        {/* Clean tabular log */}
        <div className="bg-[#12161D] border border-white/10 rounded-[4px] overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-white/10 text-xs text-[#98A2B3]">
                <th className="py-3.5 px-5 font-medium">Year</th>
                <th className="py-3.5 px-5 font-medium">Event &amp; Squad</th>
                <th className="py-3.5 px-5 font-medium">Record</th>
                <th className="py-3.5 px-5 font-medium">Outcome</th>
                <th className="py-3.5 px-5 font-medium">Engineering Note</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10 text-sm">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-10 px-5 text-center text-[#98A2B3]">
                    No entries match this filter yet.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-4 px-5 font-mono-tabular text-[#E6EAF0] align-top">
                      {item.year}
                    </td>
                    <td className="py-4 px-5 align-top">
                      <p className="font-medium text-[#E6EAF0]">{item.event}</p>
                      <p className="text-xs text-[#98A2B3] mt-0.5">{TEAM_LABELS[item.team]}</p>
                    </td>
                    <td className="py-4 px-5 align-top">
                      <p className="font-medium text-[#E6EAF0]">{item.title}</p>
                      <p className="text-xs text-[#98A2B3] mt-0.5">{item.result}</p>
                    </td>
                    <td className="py-4 px-5 align-top">
                      <span
                        className={`text-xs font-medium ${
                          item.outcome === 'Win'
                            ? 'text-[#D99B26]'
                            : item.outcome === 'Debut'
                              ? 'text-[#1D7BE8]'
                              : item.outcome === 'Lesson'
                                ? 'text-[#C27878]'
                                : 'text-[#E6EAF0]'
                        }`}
                      >
                        {item.outcome}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-xs text-[#98A2B3] leading-relaxed max-w-sm align-top">
                      {item.note}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
