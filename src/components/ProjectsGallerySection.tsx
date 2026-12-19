import { PROJECTS } from '../data/clubSeed';

export function ProjectsGallerySection() {
  return (
    <section id="projects" className="bg-[#0E1117] border-t border-white/10 py-24 scroll-mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-14">
          <p className="text-xs font-medium tracking-[0.16em] text-[#e09454] mb-3">
            04. Our Projects
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-[#E6EAF0] leading-[1.02] balance-text">
            Current machines across every division.
          </h2>
          <p className="mt-3 text-sm text-[#98A2B3] max-w-xl">
            Hardware engineered, fabricated, and tested inside the Student Activity Centre by Teams BlueStreak, BluePrint, and BlueBird.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {PROJECTS.map((project) => (
            <article
              key={project.id}
              className="bg-[#12161D] border border-white/10 hover:border-[#e09454]/50 rounded-[4px] overflow-hidden flex flex-col group transition-colors duration-200"
            >
              <div className="relative aspect-[16/10] bg-[#0B0D11] overflow-hidden">
                <img
                  src={project.image}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-105"
                />
              </div>
              <div className="p-6 flex flex-col flex-1">
                <div className="flex items-center justify-between text-xs text-[#98A2B3]">
                  <span>{project.status}</span>
                  <span className="font-mono-tabular">{project.year}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold text-[#E6EAF0]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm text-[#98A2B3] leading-relaxed flex-1">
                  {project.summary}
                </p>
                <dl className="mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-4">
                  {project.specs.map((spec) => (
                    <div key={spec.label}>
                      <dt className="text-[11px] text-[#98A2B3]">{spec.label}</dt>
                      <dd className="mt-0.5 text-xs font-medium text-[#E6EAF0]">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
