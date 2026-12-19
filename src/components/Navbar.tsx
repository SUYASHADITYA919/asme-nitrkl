import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenJoin: () => void;
  onOpenAdmin: () => void;
  onGoHome: () => void;
  onNavigateSection?: (sectionId: string) => void;
  applicationCount: number;
}

const NAV_LINKS = [
  { href: '#about', id: 'about', label: 'About' },
  { href: '#divisions', id: 'divisions', label: 'Divisions' },
  { href: '#data', id: 'data', label: 'Data' },
  { href: '#projects', id: 'projects', label: 'Projects' },
  { href: '#events', id: 'events', label: 'Events' },
  { href: '#achievements', id: 'achievements', label: 'Achievements' },
] as const;

export function Navbar({
  onOpenJoin,
  onOpenAdmin,
  onGoHome,
  onNavigateSection,
  applicationCount,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    if (!onNavigateSection) return;
    e.preventDefault();
    onNavigateSection(sectionId);
    setMobileOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-[#0B0D11]/95 border-b border-white/10'
          : 'bg-[#0B0D11]/75 border-b border-white/5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Zone 1: Uploaded ASME NIT Rourkela transparent logo clicking to Home */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onGoHome();
            setMobileOpen(false);
          }}
          aria-label="ASME NIT Rourkela Home"
          className="flex items-center whitespace-nowrap shrink-0 py-1 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D7BE8]"
        >
          <img
            src="/assets/asme-logo-transparent.png"
            alt="ASME NIT Rourkela Student Section"
            className="h-12 sm:h-13 w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
          />
        </a>

        {/* Zone 2: Clean single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleLinkClick(e, link.id)}
              className="text-sm font-medium text-[#98A2B3] hover:text-[#E6EAF0] transition-colors whitespace-nowrap shrink-0 relative py-1 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-0 after:bg-[#1D7BE8] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
          <button
            type="button"
            onClick={onOpenJoin}
            className="text-sm font-medium text-[#98A2B3] hover:text-[#E6EAF0] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Join Us
          </button>
        </nav>

        {/* Zone 3: Single primary action button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Admin{applicationCount > 0 ? ` (${applicationCount})` : ''}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-[#E6EAF0] border border-white/15 rounded-[4px] hover:border-white/35 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#12161D] border-b border-white/10 px-4 py-4">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.id)}
                className="px-3 py-2.5 text-sm font-medium text-[#E6EAF0] hover:bg-white/5 rounded-[4px] transition-colors"
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenJoin();
              }}
              className="text-left px-3 py-2.5 text-sm font-medium text-[#E6EAF0] hover:bg-white/5 rounded-[4px] transition-colors cursor-pointer"
            >
              Join Us
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenAdmin();
              }}
              className="mt-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#1D7BE8] hover:bg-[#368EF0] rounded-[4px] transition-colors cursor-pointer"
            >
              Admin{applicationCount > 0 ? ` (${applicationCount})` : ''}
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
