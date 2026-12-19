export type TeamId = 'bluestreak' | 'blueprint' | 'bluebird' | 'core';

export type AchievementOutcome = 'Win' | 'Milestone' | 'Debut' | 'Lesson';

export type GalleryCategory = 'All' | 'EHPVC' | 'IAM3D' | 'SDC & XRC' | 'Innovision' | 'Workshop';

export interface DivisionInfo {
  id: TeamId;
  name: string;
  shortTag: string;
  competitions: string;
  summary: string;
  focusAreas: string[];
  image: string;
  accentHex: string;
  memberCount: number;
}

export interface FleetMember {
  id: string;
  name: string;
  role: string;
  division: TeamId;
  photo?: string;
}

export interface TimelineMilestone {
  id: string;
  year: number;
  label: string;
  category: 'EFX' | 'Innovision' | 'Intra-Club' | 'National';
  title: string;
  summary: string;
  result: string;
  trackProgress: number; // 0 to 1 along the oxbow spline
  vehicleMode: 'hpbv' | 'drone';
}

export interface ProjectItem {
  id: string;
  title: string;
  division: TeamId;
  year: string;
  status: string;
  summary: string;
  specs: { label: string; value: string }[];
  image: string;
}

export interface ClubEvent {
  id: string;
  title: string;
  category: 'ASME EFX' | 'Innovision' | 'Intra-Club';
  date: string;
  venue: string;
  description: string;
  registrationOpen: boolean;
  registrationsCount: number;
  image: string;
}

export interface AchievementItem {
  id: string;
  year: number;
  event: string;
  team: TeamId;
  title: string;
  outcome: AchievementOutcome;
  result: string;
  note: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  round: string;
  year: number;
  category: Exclude<GalleryCategory, 'All'>;
  caption: string;
  image: string;
}

export interface JoinApplication {
  id: string;
  fullName: string;
  rollNumber: string;
  email: string;
  branch: string;
  preferredTeam: TeamId;
  motivation: string;
  submittedAt: string;
}

export interface ClubDatabase {
  achievements: AchievementItem[];
  events: ClubEvent[];
  members: FleetMember[];
  applications: JoinApplication[];
}
