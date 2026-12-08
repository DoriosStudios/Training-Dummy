import { system, world } from "@minecraft/server";
import { ModalFormData } from "@minecraft/server-ui";

const DAMAGE_DECIMALS_KEY = "dorios:dummy_damage_decimals";
const MIN_DECIMALS = 0;
const MAX_DECIMALS = 6;
const DEFAULT_DECIMALS = 2;

function normalizeDecimals(value) {
    if (typeof value !== "number" || !Number.isFinite(value)) {
        return DEFAULT_DECIMALS;
    }

    return Math.min(MAX_DECIMALS, Math.max(MIN_DECIMALS, Math.round(value)));
}

export function getDamageDecimals() {
    return normalizeDecimals(world.getDynamicProperty(DAMAGE_DECIMALS_KEY));
}

async function openSettings(player) {
    try {
        const response = await new ModalFormData()
            .title({ translate: "item.dorios:dummy_settings.name" })
            .slider({ translate: "ui.dorios:dummy_settings.damage_decimals" }, MIN_DECIMALS, MAX_DECIMALS, {
                defaultValue: getDamageDecimals(),
                valueStep: 1,
                tooltip: { translate: "ui.dorios:dummy_settings.damage_decimals.tooltip" }
            })
            .show(player);

        const decimals = response.formValues?.[0];
        if (!response.canceled && typeof decimals === "number") {
            world.setDynamicProperty(DAMAGE_DECIMALS_KEY, normalizeDecimals(decimals));
        }
    } catch (error) {
        if (player.isValid) console.warn(`[Training Dummy] Could not open or save settings: ${error}`);
    }
}

system.beforeEvents.startup.subscribe(({ itemComponentRegistry }) => {
    itemComponentRegistry.registerCustomComponent("dorios:dummy_settings", {
        onUse({ source }) {
            if (source?.typeId === "minecraft:player") {
                system.run(() => openSettings(source));
            }
        }
    });
});
