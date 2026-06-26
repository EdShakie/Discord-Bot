// Excerpt: Host/player grouping for hot drop matchmaking
// Source: features/hot-drop/start_game.ts (portfolio excerpt)

export function groupPlayers(
    hosts: Snowflake[],
    players: Snowflake[],
    strikeMode: boolean,
) {
    const kMaxAssignedPlayers = config.max_players - 1;
    players = [...players]; // copy — we splice below

    const groups: { host: Snowflake; players: Snowflake[] }[] = [];

    hosts.forEach((host) => {
        const assignedPlayers: Snowflake[] = [];

        if (strikeMode) {
            // Random fill — spread players across simultaneous squads
            for (let i = 0; i < kMaxAssignedPlayers; i++) {
                if (players.length > 0) {
                    const randomIndex = Math.floor(Math.random() * players.length);
                    assignedPlayers.push(players.splice(randomIndex, 1)[0]);
                }
            }
        } else {
            // FIFO — first joined, first assigned
            for (let i = 0; i < kMaxAssignedPlayers && players.length > 0; i++) {
                assignedPlayers.push(players.shift()!);
            }
        }

        if (assignedPlayers.length > 0) {
            groups.push({ host, players: assignedPlayers });
        }
    });

    return groups;
}
