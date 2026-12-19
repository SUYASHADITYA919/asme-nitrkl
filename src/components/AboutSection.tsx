import { CLUB_IMAGES } from '../data/clubSeed';

interface AboutSectionProps {
  memberCount: number;
}

const PILLARS = [
  {
    index: '01',
    title: 'Mechanical Engineering',
    body: 'Tubular spaceframe design, drivetrain gear trains, suspension kinematics, FEA crash studies, and composite layup inside the SAC workshop.',
  },
  {
    index: '02',
    title: 'Electronics & Control',
    body: 'Custom telemetry wiring, motor controllers, sensor fusion rigs, and embedded firmware powering our autonomous rovers and multi-rotor airframes.',
  },
  {
    index: '03',
    title: 'Rapid Fabrication',
    body: 'From TIG-welded AISI 4130 steel frames to CNC spur gears and carbon-reinforced 3D printed parts tested until failure and rebuilt stronger.',
  },
] as const;

export function AboutSection({ memberCount }: AboutSectionProps) {
  return (
    <section id="about" className="bg-[#0B0D11] border-t border-white/10 py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.16em] text-[#1D7BE8] mb-3">
                01. About the Section
              </p>
              <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#E6EAF0] leading-[1.02] balance-text">
                Built in the workshop, proved on the track.
              </h2>
              <p className="mt-5 text-[15px] text-[#98A2B3] leading-relaxed max-w-xl">
                ASME NIT Rourkela brings together mechanical, electrical, and computer engineering undergraduates who prefer physical hardware over slide decks. Every season we run full design cycles across three flagship competition teams, document our failures honestly, and carry those lessons straight into the next build.
              </p>
            </div>

            <div className="mt-10 pt-8 border-t border-white/10 grid sm:grid-cols-3 gap-6">
              {PILLARS.map((pillar) => (
                <div key={pillar.index}>
                  <span className="font-mono-tabular text-xs text-[#1D7BE8]">{pillar.index}</span>
                  <h3 className="mt-1.5 text-sm font-semibold text-[#E6EAF0]">{pillar.title}</h3>
                  <p className="mt-1.5 text-xs text-[#98A2B3] leading-relaxed">{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col">
            <div className="relative flex-1 min-h-[320px] bg-[#12161D] border border-white/10 rounded-[4px] overflow-hidden group">
              <img
                src={CLUB_IMAGES.workshopBuild}
                alt="ASME NIT Rourkela students inspecting a welded steel roll-cage inside the fabrication bay"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 p-5 bg-[#0B0D11]/90 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[#E6EAF0]">Student Activity Centre Bay</p>
                  <p className="text-xs text-[#98A2B3]">NIT Rourkela, Odisha 769008</p>
                </div>
                <div className="flex items-center gap-6 text-right">
                  <div>
                    <p className="font-mono-tabular text-lg font-medium text-[#E6EAF0]">3 + 1</p>
                    <p className="text-[11px] text-[#98A2B3]">Active teams</p>
                  </div>
                  <div>
                    <p className="font-mono-tabular text-lg font-medium text-[#E6EAF0]">{memberCount}+</p>
                    <p className="text-[11px] text-[#98A2B3]">Rostered builders</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
