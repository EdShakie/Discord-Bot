// Excerpt: Document Op time window and expiry rules
// Source: features/registers/departure_link.ts (portfolio excerpt)

function documentOpWindowMs(): number {
    return config.document_op_window_hours * 60 * 60 * 1000;
}

export function isDocumentOpWindowOpenForSentAt(sentAtMs: number, nowMs = Date.now()): boolean {
    if (!sentAtMs) return false;
    return nowMs - sentAtMs <= documentOpWindowMs();
}

export async function isDocumentOpWindowOpen(
    sourceType: "scheduled" | "hot_drop",
    sourceId: number,
): Promise<boolean> {
    if (sourceType === "scheduled") {
        const deployment = await Deployment.findOne({ where: { id: sourceId } });
        if (!deployment?.departureMessageId || deployment.documentOpExpired) {
            return false;
        }
        return isDocumentOpWindowOpenForSentAt(Number(deployment.departureNoticeSentAt) || 0);
    }

    const run = await HotDropRun.findOne({ where: { id: sourceId } });
    if (!run?.departureMessageId || run.strikeMode || run.documentOpExpired) {
        return false;
    }
    return isDocumentOpWindowOpenForSentAt(Number(run.startedAt) || 0);
}

// Minute cron strips buttons and sets documentOpExpired on rows past cutoff
