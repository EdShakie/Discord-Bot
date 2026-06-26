// Excerpt: Weekly champion snapshot and scoring mode transition
// Source: features/champions/stats.ts (portfolio excerpt)

const kMaxPastWeeks = 6;
let _lastWeeklySnapshotWeekKey = "";

export async function getChampionLeaderStats(guild: Guild): Promise<ChampionLeaderStats> {
    if (await isChampionsRegisterStatsActive(guild.id)) {
        return getRegisterLeaderStats(guild); // officer-reviewed registers
    }
    return getHotDropLeaderStats(guild); // bootstrap week(s)
}

async function snapshotCurrentWeek(useRegisterStats: boolean): Promise<void> {
    const weekStart = getCurrentHotDropWeekStart();
    const weekKey = weekStart.toISODate() ?? "";
    if (!weekKey) return;

    const queryTop = useRegisterStats ? queryRegisterTopUserId : queryHotDropTopUserId;
    const [topHostRow, topPlayerRow] = await Promise.all([
        queryTop("host", weekStart.toJSDate()),
        queryTop("player", weekStart.toJSDate()),
    ]);

    // Upsert weekly_champion row, then trim to kMaxPastWeeks archived weeks
}

export async function maybeRunWeeklyChampionCycle(): Promise<boolean> {
    if (!isHotDropWeeklyPurgeTime()) return false;

    const weekKey = getCurrentHotDropWeekStart().toISODate() ?? "";
    if (weekKey === _lastWeeklySnapshotWeekKey) return false; // idempotent guard
    _lastWeeklySnapshotWeekKey = weekKey;

    const useRegisterStats = await isChampionsRegisterStatsActive();
    await snapshotCurrentWeek(useRegisterStats);
    if (!useRegisterStats) {
        await activateChampionsRegisterStats();
    }
    await purgeHotDropStatsBeforeCurrentWeek();
    return true;
}
