import { Client, TextChannel } from "discord.js";
import { getConfig } from "./config.js";

type NotifyReason = "started" | "fired" | "disabled" | "manual";

export async function notifyStaff(
  client: Client,
  guildId: string,
  reason: NotifyReason,
  nextPingAt?: number
): Promise<void> {
  const cfg = getConfig(guildId);
  if (!cfg.staffChannelId) return;

  try {
    const channel = await client.channels.fetch(cfg.staffChannelId);
    if (!channel || !(channel instanceof TextChannel)) return;

    const pingChannelPart = cfg.pingChannelId ? ` in <#${cfg.pingChannelId}>` : "";
    const nextTs = nextPingAt ? Math.floor(nextPingAt / 1000) : null;

    let content: string;
    switch (reason) {
      case "started":
        content = [
          `**⏰ Dead Chat Timer Started**`,
          ``,
          `Interval: every **${cfg.timerMinutes} min**`,
          `Ping channel: ${cfg.pingChannelId ? `<#${cfg.pingChannelId}>` : "not set"}`,
          nextTs ? `Next ping: <t:${nextTs}:F> — <t:${nextTs}:R>` : "",
        ].filter(Boolean).join("\n");
        break;

      case "fired":
        content = [
          `**✅ Dead Chat Ping Sent**${pingChannelPart}`,
          ``,
          nextTs ? `Next ping: <t:${nextTs}:F> — <t:${nextTs}:R>` : "",
        ].filter(Boolean).join("\n");
        break;

      case "disabled":
        content = `**🔕 Dead Chat Timer Disabled**\nNo more automatic pings will be sent.`;
        break;

      case "manual":
        content = `**📢 Manual Dead Chat Ping Sent**${pingChannelPart}`;
        break;
    }

    await channel.send({ content });
  } catch {
    // silently ignore staff notify failures
  }
}
