// Excerpt: DeploymentManager cron registration
// Source: features/deployments/manager.ts (portfolio excerpt)

export class DeploymentManager {
    public static async init(client: Client) {
        if (DeploymentManager._instance) {
            throw new Error("DeploymentManager is already initialized.");
        }
        DeploymentManager._instance = new DeploymentManager(client);

        // Run on startup, then every minute
        await DeploymentManager._instance._checkDeployments();
        cron.schedule('* * * * *', DeploymentManager._instance._checkDeployments.bind(DeploymentManager._instance));

        // Hourly: hard-delete soft-deleted deployments
        await DeploymentManager._instance._removeDeletedDeployments();
        cron.schedule("0 * * * *", DeploymentManager._instance._removeDeletedDeployments.bind(DeploymentManager._instance));

        // Daily: purge orphaned signups
        await DeploymentManager._instance._removeInvalidSignups();
        cron.schedule("0 0 * * *", DeploymentManager._instance._removeInvalidSignups.bind(DeploymentManager._instance));
    }

    private async _checkDeployments() {
        const now = DateTime.now();
        await sendDeploymentNotices(this._client, now);
        await startDeployments(this._client, now);
        await deleteOldDeployments(this._client, now);
        await expireExpiredDocumentOpButtons(this._client);
        if (await maybeRunWeeklyChampionCycle()) {
            await updateChampionsShowcase(this._client);
        }
    }
}
