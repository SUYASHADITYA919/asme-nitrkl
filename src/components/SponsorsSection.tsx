interface SponsorItem {
  id: string;
  name: string;
  category: string;
  glyph: string;
  accent: string;
}

const SPONSORS: SponsorItem[] = [
  { id: 'solidworks', name: 'SolidWorks', category: 'CAD Partner', glyph: 'SW', accent: '#E5484D' },
  { id: 'ansys', name: 'Ansys', category: 'FEA & CFD Simulation', glyph: 'AY', accent: '#F0B429' },
  { id: 'mathworks', name: 'MathWorks', category: 'Control & Modeling', glyph: 'MW', accent: '#D97736' },
  { id: 'nalco', name: 'NALCO', category: 'Industrial Partner', glyph: 'NL', accent: '#C87842' },
  { id: 'nitr', name: 'NIT Rourkela', category: 'Host Institute', glyph: 'NR', accent: '#1D7BE8' },
  { id: 'phoenix', name: 'Phoenix', category: 'Hardware Partner', glyph: 'PX', accent: '#E07A3A' },
  { id: 'sae', name: 'SAE', category: 'Mobility Partner', glyph: 'SA', accent: '#4C9BF5' },
];

export function SponsorsSection() {
  // Duplicate array twice so CSS marquee translates seamlessly -50% with zero gap
  const trackItems = [...SPONSORS, ...SPONSORS];

  return (
    <section
      id="sponsors"
      className="bg-[#0E1117] border-t border-white/10 py-20 overflow-hidden scroll-mt-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 text-center">
        <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#e09454] mb-2.5">
          Sponsors &amp; Partners
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#E6EAF0]">
          Backed by industry leaders &amp; institute partners.
        </h2>
      </div>

      {/* Hovering any sponsor gently pauses the continuous marquee */}
      <div className="relative group select-none">
        {/* Soft left/right edge masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-28 z-10 bg-[linear-gradient(to_right,#0E1117,transparent)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-28 z-10 bg-[linear-gradient(to_left,#0E1117,transparent)]"
        />

        <div className="sponsor-marquee-track flex items-stretch gap-5 w-max px-3">
          {trackItems.map((sponsor, idx) => (
            <div
              key={`${sponsor.id}-${idx}`}
              className="w-[216px] sm:w-[238px] shrink-0 bg-[#12161D] border border-white/10 hover:border-[#e09454]/65 rounded-[4px] px-5 py-5 flex items-center gap-4 transition-all duration-300 hover:-translate-y-1 hover:bg-[#171b22]"
            >
              <span
                aria-hidden="true"
                style={{ borderColor: `${sponsor.accent}66`, color: sponsor.accent }}
                className="w-11 h-11 shrink-0 rounded-[4px] border bg-[#0B0D11] flex items-center justify-center font-display text-lg font-bold tracking-wider"
              >
                {sponsor.glyph}
              </span>
              <div className="min-w-0">
                <p className="font-display text-xl font-bold tracking-wide text-[#E6EAF0] leading-tight truncate">
                  {sponsor.name}
                </p>
                <p className="mt-0.5 text-[11px] text-[#98A2B3] truncate">
                  {sponsor.category}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
