import { Client, TextChannel } from "discord.js";
import { getConfig, updateConfig } from "./config.js";
import { getRandomFact, getRandomCategory } from "./config.js";
import type { FactCategory } from "./config.js";
import { buildPingMessage } from "./messages.js";
import { notifyStaff } from "./staffNotify.js";

const timers = new Map<string, ReturnType<typeof setTimeout>>();

export function scheduleTimer(client: Client, guildId: string): void {
  clearTimer(guildId);

  const config = getConfig(guildId);
  if (!config.timerMinutes || !config.pingChannelId) return;

  const ms = config.timerMinutes * 60 * 1000;
  const nextPingAt = Date.now() + ms;
  updateConfig(guildId, { nextPingAt });

  const run = async () => {
    const cfg = getConfig(guildId);
    if (!cfg.timerMinutes || !cfg.pingChannelId) return;

    try {
      const channel = await client.channels.fetch(cfg.pingChannelId);
      if (!channel || !(channel instanceof TextChannel)) {
        console.warn(`[Timer] Channel ${cfg.pingChannelId} not found`);
        return;
      }

      const category: FactCategory =
        cfg.factCategory === "random" ? getRandomCategory() : cfg.factCategory;
      const fact = getRandomFact(category);
      const message = await buildPingMessage(cfg.pingRoleId, category, fact, "timer");
      await channel.send(message);
      console.log(`[Timer] Sent dead chat ping in guild ${guildId} (${category})`);

      // Schedule next ping and notify staff
      const nextMinutes = getConfig(guildId).timerMinutes;
      if (nextMinutes) {
        const nextAt = Date.now() + nextMinutes * 60 * 1000;
        updateConfig(guildId, { nextPingAt: nextAt });
        const t = setTimeout(run, nextMinutes * 60 * 1000);
        timers.set(guildId, t);
        await notifyStaff(client, guildId, "fired", nextAt);
      }
    } catch (err) {
      console.error(`[Timer] Error sending ping in guild ${guildId}:`, err);
    }
  };

  const t = setTimeout(run, ms);
  timers.set(guildId, t);
  console.log(`[Timer] Scheduled for guild ${guildId} — every ${config.timerMinutes} min`);
}

export function clearTimer(guildId: string): void {
  const existing = timers.get(guildId);
  if (existing) {
    clearTimeout(existing);
    timers.delete(guildId);
  }
}
