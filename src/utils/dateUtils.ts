export interface DailyQuestStats {
  lessonsCompleted: number;
  xpEarned: number;
  maintainedHearts: boolean;
  gamesPlayed?: number;
  storiesRead?: number;
}

/**
 * Returns YYYY-MM-DD in the user's LOCAL timezone.
 * Avoids UTC mismatch where evenings (after 6 PM in Mexico/UTC-6) turn into tomorrow.
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

/**
 * Returns true if the user has a positive streakDays count, but their lastActiveDate
 * is older than yesterday (meaning they missed at least one full day).
 */
export function isStreakBroken(lastActiveDate: string, streakDays: number): boolean {
  if (streakDays <= 0) return false;
  if (!lastActiveDate) return true;
  const today = getLocalDateKey();
  const yesterday = getYesterdayDateKey();
  return lastActiveDate !== today && lastActiveDate !== yesterday;
}

/**
 * Retrieves today's accumulated lesson, XP, and heart metrics for daily quests.
 */
export function getDailyQuestStats(dateKey: string = getLocalDateKey()): DailyQuestStats {
  try {
    const raw = localStorage.getItem(`genki_daily_stats_${dateKey}`);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        lessonsCompleted: Number(parsed.lessonsCompleted) || 0,
        xpEarned: Number(parsed.xpEarned) || 0,
        maintainedHearts: Boolean(parsed.maintainedHearts),
        gamesPlayed: Number(parsed.gamesPlayed) || 0,
        storiesRead: Number(parsed.storiesRead) || 0
      };
    }
  } catch {
    // fallback on storage error
  }
  return { lessonsCompleted: 0, xpEarned: 0, maintainedHearts: false, gamesPlayed: 0, storiesRead: 0 };
}

/**
 * Records completed lesson activity into today's local bucket.
 */
export function recordDailyLessonActivity(earnedXp: number, currentHearts: number): DailyQuestStats {
  const dateKey = getLocalDateKey();
  const current = getDailyQuestStats(dateKey);
  const updated: DailyQuestStats = {
    ...current,
    lessonsCompleted: current.lessonsCompleted + 1,
    xpEarned: current.xpEarned + earnedXp,
    maintainedHearts: current.maintainedHearts || currentHearts >= 3
  };
  try {
    localStorage.setItem(`genki_daily_stats_${dateKey}`, JSON.stringify(updated));
  } catch {
    // ignore
  }
  return updated;
}

/**
 * Records a completed minigame or graded story into today's stats.
 */
export function recordDailyExploreActivity(kind: 'game' | 'story', earnedXp: number = 0): void {
  const dateKey = getLocalDateKey();
  const current = getDailyQuestStats(dateKey);
  const updated: DailyQuestStats = {
    ...current,
    xpEarned: current.xpEarned + earnedXp,
    gamesPlayed: (current.gamesPlayed || 0) + (kind === 'game' ? 1 : 0),
    storiesRead: (current.storiesRead || 0) + (kind === 'story' ? 1 : 0)
  };
  try {
    localStorage.setItem(`genki_daily_stats_${dateKey}`, JSON.stringify(updated));
  } catch {
    // ignore
  }
}

/**
 * Returns the last 7 days of local stats (oldest -> today) for weekly charts.
 */
export function getWeeklyDailyStats(): { dateKey: string; label: string; xpEarned: number; lessonsCompleted: number }[] {
  const dayNames = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];
  const result: { dateKey: string; label: string; xpEarned: number; lessonsCompleted: number }[] = [];
  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date();
    d.setDate(d.getDate() - offset);
    const key = getLocalDateKey(d);
    const stats = getDailyQuestStats(key);
    result.push({
      dateKey: key,
      label: offset === 0 ? 'Hoy' : dayNames[d.getDay()],
      xpEarned: stats.xpEarned,
      lessonsCompleted: stats.lessonsCompleted
    });
  }
  return result;
}

