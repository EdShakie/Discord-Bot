// Excerpt: Declarative button handler registration
// Source: buttons/button.ts + interactions/ (portfolio excerpt)

export class Button {
    public id: string;
    public cooldown?: Duration;
    public permissions: PermissionsConfig;
    public callback: (params: { interaction: ButtonInteraction<'cached'> }) => Promise<void>;

    constructor({ id, cooldown, permissions, callback }: ButtonConfig) {
        this.id = id;
        this.cooldown = cooldown;
        this.permissions = permissions;
        this.callback = callback;
    }
}

// Usage: each interaction file exports a configured Button instance
export const HelldiversFactionNewButton = new Button({
    id: "helldiversFactionNew",
    cooldown: Duration.fromDurationLike({ seconds: config.buttonCooldownSeconds }),
    permissions: { requiredPermissions: [] },
    callback: async ({ interaction }) => {
        const modal = buildCallsignRequestModal();
        await interaction.showModal(modal);
    },
});

// Event router dispatches by customId → Button.callback with cooldown + permission checks
