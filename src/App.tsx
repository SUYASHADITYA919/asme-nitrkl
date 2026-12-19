import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AchievementsSection } from './components/AchievementsSection';
import { AdminPanelModal } from './components/AdminPanelModal';
import { DivisionsSection } from './components/DivisionsSection';
import { EntranceLoader } from './components/EntranceLoader';
import { EventsSection } from './components/EventsSection';
import { Footer } from './components/Footer';
import { GlowingCursor } from './components/GlowingCursor';
import { HeroSection } from './components/HeroSection';
import { JoinUsModal } from './components/JoinUsModal';
import { Navbar } from './components/Navbar';
import { ProjectsGallerySection } from './components/ProjectsGallerySection';
import { ScrollGallerySection } from './components/ScrollGallerySection';
import { ScrollTimelineSection } from './components/ScrollTimelineSection';
import { SponsorsSection } from './components/SponsorsSection';
import { TeamDetailPage } from './components/TeamDetailPage';
import { INITIAL_CLUB_DB } from './data/clubSeed';
import type {
  AchievementItem,
  ClubDatabase,
  FleetMember,
  TeamId,
} from './types/club';
import { loadClubDatabase, resetClubDatabase, saveClubDatabase } from './utils/storage';

const VALID_TEAM_IDS: TeamId[] = ['bluestreak', 'blueprint', 'bluebird', 'core'];

function parseTeamHash(): TeamId | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#team\/([a-z]+)$/);
  if (!match) return null;
  const candidate = match[1] as TeamId;
  return VALID_TEAM_IDS.includes(candidate) ? candidate : null;
}

export default function App() {
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    return params.get('autostart') === '1';
  });

  const [db, setDb] = useState<ClubDatabase>(() => loadClubDatabase(INITIAL_CLUB_DB));
  const [selectedTeam, setSelectedTeam] = useState<TeamId | null>(() => parseTeamHash());
  const [joinOpen, setJoinOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    saveClubDatabase(db);
  }, [db]);

  useEffect(() => {
    document.body.dataset.state = introDone ? 'ready' : 'loading';
  }, [introDone]);

  useEffect(() => {
    const onHashChange = () => {
      setSelectedTeam(parseTeamHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const scrollToSection = useCallback((sectionId: string) => {
    const scrollNow = () => {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
    };

    if (parseTeamHash() !== null || selectedTeam !== null) {
      setSelectedTeam(null);
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}#${sectionId}`);
      requestAnimationFrame(() => {
        requestAnimationFrame(scrollNow);
      });
      return;
    }

    scrollNow();
  }, [selectedTeam]);

  const handleGoHome = () => {
    setSelectedTeam(null);
    window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTeam = (teamId: TeamId) => {
    setSelectedTeam(teamId);
    window.location.hash = `team/${teamId}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExploreEfx = () => {
    scrollToSection('data');
  };

  const handleViewFleet = () => {
    scrollToSection('divisions');
  };

  const handleRegisterEvent = (eventId: string) => {
    setDb((prev) => ({
      ...prev,
      events: prev.events.map((ev) =>
        ev.id === eventId
          ? { ...ev, registrationsCount: ev.registrationsCount + 1 }
          : ev
      ),
    }));
  };

  const handleAddAchievement = (item: AchievementItem) => {
    setDb((prev) => ({
      ...prev,
      achievements: [item, ...prev.achievements],
    }));
  };

  const handleDeleteAchievement = (id: string) => {
    setDb((prev) => ({
      ...prev,
      achievements: prev.achievements.filter((a) => a.id !== id),
    }));
  };

  const handleAddMember = (member: FleetMember) => {
    setDb((prev) => ({
      ...prev,
      members: [...prev.members, member],
    }));
  };

  const handleDeleteMember = (id: string) => {
    setDb((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== id),
    }));
  };

  const handleDeleteApplication = (id: string) => {
    setDb((prev) => ({
      ...prev,
      applications: prev.applications.filter((a) => a.id !== id),
    }));
  };

  const handleResetDemoData = () => {
    resetClubDatabase();
    setDb(INITIAL_CLUB_DB);
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#E6EAF0]">
      <GlowingCursor />
      {!introDone && <EntranceLoader onComplete={handleLoaderComplete} />}

      <Navbar
        onOpenJoin={() => setJoinOpen(true)}
        onOpenAdmin={() => setAdminOpen(true)}
        onGoHome={handleGoHome}
        onNavigateSection={scrollToSection}
        applicationCount={db.applications.length}
      />

      <div
        className={`origin-top transition-opacity duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          introDone ? 'opacity-100' : 'opacity-90'
        }`}
      >

        {selectedTeam ? (
          <TeamDetailPage
            teamId={selectedTeam}
            members={db.members}
            onBack={handleGoHome}
            onSelectTeam={handleSelectTeam}
          />
        ) : (
          <main>
            <HeroSection
              active={introDone}
              onExploreEfx={handleExploreEfx}
              onViewFleet={handleViewFleet}
            />
            <AboutSection memberCount={db.members.length} />
            <DivisionsSection
              members={db.members}
              onSelectTeam={handleSelectTeam}
            />
            <ScrollTimelineSection />
            <ProjectsGallerySection />
            <EventsSection
              events={db.events}
              onRegisterEvent={handleRegisterEvent}
            />
            <AchievementsSection achievements={db.achievements} />
            <SponsorsSection />
            <ScrollGallerySection />
          </main>
        )}

        <Footer
          onOpenJoin={() => setJoinOpen(true)}
          onOpenAdmin={() => setAdminOpen(true)}
          onNavigateSection={scrollToSection}
        />
      </div>

      <JoinUsModal
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
      />

      <AdminPanelModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        db={db}
        onAddAchievement={handleAddAchievement}
        onDeleteAchievement={handleDeleteAchievement}
        onAddMember={handleAddMember}
        onDeleteMember={handleDeleteMember}
        onDeleteApplication={handleDeleteApplication}
        onResetDemoData={handleResetDemoData}
      />
    </div>
  );
}
