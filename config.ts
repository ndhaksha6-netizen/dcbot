import type { FactCategory } from "./facts.js";

export interface GuildConfig {
  guildId: string;
  pingRoleId: string | null;
  factCategory: FactCategory | "random";
  timerMinutes: number | null;
  pingChannelId: string | null;
  staffChannelId: string | null;
  nextPingAt: number | null; // Unix timestamp ms
}

const configs = new Map<string, GuildConfig>();

export function getConfig(guildId: string): GuildConfig {
  if (!configs.has(guildId)) {
    configs.set(guildId, {
      guildId,
      pingRoleId: null,
      factCategory: "random",
      timerMinutes: null,
      pingChannelId: null,
      staffChannelId: null,
      nextPingAt: null,
    });
  }
  return configs.get(guildId)!;
}

export function updateConfig(
  guildId: string,
  update: Partial<Omit<GuildConfig, "guildId">>
): GuildConfig {
  const current = getConfig(guildId);
  const updated = { ...current, ...update };
  configs.set(guildId, updated);
  return updated;
}
