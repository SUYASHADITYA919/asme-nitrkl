import type { ClubDatabase } from '../types/club';

const STORAGE_KEY = 'asme_nitr_club_db_v3';

export function loadClubDatabase(fallback: ClubDatabase): ClubDatabase {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ClubDatabase>;
    if (
      !Array.isArray(parsed.achievements) ||
      !Array.isArray(parsed.events) ||
      !Array.isArray(parsed.members) ||
      !Array.isArray(parsed.applications)
    ) {
      return fallback;
    }
    return {
      achievements: parsed.achievements,
      events: parsed.events,
      members: parsed.members,
      applications: parsed.applications,
    };
  } catch {
    return fallback;
  }
}

export function saveClubDatabase(db: ClubDatabase): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota or private mode failures
  }
}

export function resetClubDatabase(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
}
