interface FooterProps {
  onOpenJoin: () => void;
  onOpenAdmin: () => void;
  onNavigateSection?: (sectionId: string) => void;
}

const FOOTER_LINKS = [
  { href: '#about', id: 'about', label: 'About' },
  { href: '#divisions', id: 'divisions', label: 'Teams & Council' },
  { href: '#data', id: 'data', label: 'Oxbow Timeline' },
  { href: '#projects', id: 'projects', label: 'Projects' },
  { href: '#events', id: 'events', label: 'Events & Innovision' },
  { href: '#achievements', id: 'achievements', label: 'Achievements' },
  { href: '#sponsors', id: 'sponsors', label: 'Sponsors' },
  { href: '#gallery', id: 'gallery', label: 'Gallery' },
] as const;

export function Footer({ onOpenJoin, onOpenAdmin, onNavigateSection }: FooterProps) {
  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    if (!onNavigateSection) return;
    e.preventDefault();
    onNavigateSection(id);
  };

  return (
    <footer className="bg-[#0B0D11] border-t border-white/10 py-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-bold tracking-wider text-[#E6EAF0]">
              ASME NIT ROURKELA
            </p>
            <p className="mt-2 text-sm text-[#98A2B3] leading-relaxed max-w-sm">
              Official Student Section, Technical Society under Student Activity Centre, National Institute of Technology Rourkela, Odisha 769008.
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-[#E6EAF0] mb-3">Sections</h3>
            <ul className="space-y-2 text-xs text-[#98A2B3]">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.id)}
                    className="hover:text-[#E6EAF0] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="text-xs font-semibold text-[#E6EAF0] mb-3">Actions</h3>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenJoin}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] transition-colors cursor-pointer"
              >
                Join Us
              </button>
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-4 py-2 text-xs font-semibold text-[#E6EAF0] border border-white/20 hover:border-white/40 rounded-[4px] transition-colors cursor-pointer"
              >
                Admin Portal
              </button>
            </div>
            <p className="mt-4 text-xs text-[#98A2B3]">
              Contact: president@asmenitr.org
            </p>
          </div>
        </div>

        <div className="pt-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#98A2B3]">
          <p>© 2026 ASME NIT Rourkela Student Section.</p>
          <p>Team BlueStreak · Team BluePrint · Team BlueBird</p>
        </div>
      </div>
    </footer>
  );
}
