import { LeaderboardEntry } from '../types';

const LEADERBOARD_KEY = 'exam_challenge_eng11_leaderboard_v1';
const PREFS_KEY = 'exam_challenge_eng11_prefs_v1';

export interface UserPrefs {
  playerName: string;
  soundEnabled: boolean;
}

export function getLeaderboardData(): LeaderboardEntry[] {
  try {
    const raw = localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveScoreToLeaderboard(entry: Omit<LeaderboardEntry, 'id'>): LeaderboardEntry[] {
  const data = getLeaderboardData();
  const nextEntry: LeaderboardEntry = {
    ...entry,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
  };
  const updated = [...data, nextEntry]
    .sort((a, b) => b.score - a.score)
    .slice(0, 50);
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}

export function clearLeaderboardData(): void {
  try {
    localStorage.removeItem(LEADERBOARD_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function getUserPrefs(): UserPrefs {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return { playerName: '', soundEnabled: true };
    const parsed = JSON.parse(raw);
    return {
      playerName: typeof parsed.playerName === 'string' ? parsed.playerName : '',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return { playerName: '', soundEnabled: true };
  }
}

export function saveUserPrefs(prefs: UserPrefs): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}
