import { AttachmentBuilder } from "discord.js";
import type { FactCategory } from "./config.js";
import { categoryLabels } from "./config.js";
import { generateCategoryImage } from "./imageGen.js";

const deadChatOpeners = [
  "🌪️ Chat's been quiet... TOO quiet. Let's fix that.",
  "💤 Dead chat detected. Deploying emergency fun.",
  "🔔 Wake up, chat! PokeFanIconZ Hub demands activity.",
  "📢 The silence ends NOW. Chat manager activated.",
  "⚡ Chat flatlined. Sending a defibrillator of facts.",
  "🎯 Attention all trainers — chat needs YOU.",
  "🚨 DEAD CHAT ALERT — deploying fact cannon.",
  "🐾 PokeFanIconZ Hub Chat Manager here. No sleeping on my watch.",
];

export async function buildPingMessage(
  roleId: string | null,
  category: FactCategory,
  fact: string,
  trigger: "manual" | "timer"
): Promise<{ content: string; files?: AttachmentBuilder[] }> {
  const opener = deadChatOpeners[Math.floor(Math.random() * deadChatOpeners.length)];
  const label = categoryLabels[category];
  const rolePart = roleId ? `<@&${roleId}> ` : "";
  const footerLine =
    trigger === "timer"
      ? "🤖 PokeFanIconZ Hub Chat Manager — Auto Dead Chat Ping"
      : "🤖 PokeFanIconZ Hub Chat Manager — Manual Dead Chat Ping";

  const content = [
    `${rolePart}${opener}`,
    ``,
    `**${label} Fact**`,
    `> ${fact}`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    footerLine,
  ].join("\n");

  const imgBuf = await generateCategoryImage(category);
  if (imgBuf) {
    const attachment = new AttachmentBuilder(imgBuf, { name: `${category}.png` });
    return { content, files: [attachment] };
  }
  return { content };
}

export function buildStatusText(config: {
  pingRoleId: string | null;
  factCategory: string;
  timerMinutes: number | null;
  pingChannelId: string | null;
  staffChannelId: string | null;
  nextPingAt: number | null;
}): string {
  const roleDisplay    = config.pingRoleId    ? `<@&${config.pingRoleId}>`    : "Not set";
  const channelDisplay = config.pingChannelId ? `<#${config.pingChannelId}>` : "Not set";
  const staffDisplay   = config.staffChannelId ? `<#${config.staffChannelId}>` : "Not set";

  let timerDisplay = "Off";
  if (config.timerMinutes) {
    if (config.timerMinutes >= 60 && config.timerMinutes % 60 === 0) {
      const h = config.timerMinutes / 60;
      timerDisplay = `Every ${h}h`;
    } else {
      timerDisplay = `Every ${config.timerMinutes} min`;
    }
  }

  let nextPingDisplay = "—";
  if (config.nextPingAt) {
    const ts = Math.floor(config.nextPingAt / 1000);
    nextPingDisplay = `<t:${ts}:F> (<t:${ts}:R>)`;
  }

  return [
    `**⚙️ PokeFanIconZ Hub Chat Manager — Settings**`,
    ``,
    `📣 **Ping Role:** ${roleDisplay}`,
    `📺 **Ping Channel:** ${channelDisplay}`,
    `👮 **Staff Channel:** ${staffDisplay}`,
    `📂 **Fact Category:** \`${config.factCategory}\``,
    `⏰ **Auto Timer:** ${timerDisplay}`,
    `🕐 **Next Ping:** ${nextPingDisplay}`,
    ``,
    `Use /set commands to change any setting.`,
  ].join("\n");
}
