// Excerpt: Strike-mode embed update throttling
// Source: features/hot-drop/queue.ts (portfolio excerpt)

let _kLastHotDropPanelUpdate: DateTime = DateTime.now();
const _kHotDropPanelUpdateInterval = Duration.fromDurationLike({ seconds: 3 });
let _kHotDropEmbedUpdateTimer: NodeJS.Timeout | null = null;

async function _updateHotDropEmbed(
    client: Client,
    nextDeploymentTime: DateTime,
    strikeModeEnabled: boolean,
) {
    // During strikes many people sign up at once — don't edit the panel on every join.
    if (_kHotDropEmbedUpdateTimer) {
        clearTimeout(_kHotDropEmbedUpdateTimer);
        _kHotDropEmbedUpdateTimer = null;
    }

    const now = DateTime.now();
    const nextPanelUpdate = _kLastHotDropPanelUpdate.plus(_kHotDropPanelUpdateInterval);
    const timeToNextPanelUpdate = nextPanelUpdate.diff(now);

    // Strike mode: defer; normal mode: update immediately for responsive UX.
    if (strikeModeEnabled && timeToNextPanelUpdate.toMillis() > 0) {
        _kHotDropEmbedUpdateTimer = setTimeout(
            () => _updateHotDropEmbedInternal(client, nextDeploymentTime, strikeModeEnabled),
            timeToNextPanelUpdate.toMillis(),
        );
    } else {
        _kLastHotDropPanelUpdate = now;
        await _updateHotDropEmbedInternal(client, nextDeploymentTime, strikeModeEnabled);
    }
}
