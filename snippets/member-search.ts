// Excerpt: Tiered nickname resolution for deployment registers
// Source: features/registers/register_members.ts (portfolio excerpt)

export async function resolveNicknamesToUserIds(
    guild: Guild,
    usernames: string[],
): Promise<ResolveResult> {
    const userIds: string[] = [];
    const unresolved: string[] = [];
    const ambiguousMatches: AmbiguousMatch[] = [];

    for (const username of usernames) {
        const searchTerm = username.toLowerCase().trim();
        if (!searchTerm) continue;

        // 1. Exact match in member cache (nickname only, role filters applied)
        let member = guild.members.cache.find((m) => {
            if (isRetiredMember(m) || isExcludedMember(m)) return false;
            return (m.nickname?.toLowerCase() ?? "") === searchTerm;
        });

        // 2. Partial match in cache
        if (!member) {
            member = guild.members.cache.find((m) => {
                if (isRetiredMember(m) || isExcludedMember(m)) return false;
                const nick = m.nickname?.toLowerCase() ?? "";
                return nick.includes(searchTerm) ||
                    nick.split(" ").some((part) => part.includes(searchTerm));
            });
        }

        // 3. Discord API search fallback
        if (!member && typeof guild.members.search === "function") {
            const results = await guild.members.search({ query: searchTerm, limit: 20 });
            // ... similarity scoring when multiple candidates ...
        }

        if (member) {
            userIds.push(member.id);
        } else {
            unresolved.push(username);
        }
    }

    return { userIds, unresolved, ambiguousMatches };
}
