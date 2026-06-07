import {
  SlashCommandBuilder,
  ChatInputCommandInteraction,
  PermissionFlagsBits,
  TextChannel,
  AttachmentBuilder,
  roleMention,
} from "discord.js";
import { getConfig, updateConfig } from "./config.js";
import {
  getRandomFact,
  getRandomCategory,
  categoryLabels,
  type FactCategory,
} from "./config.js";
import { buildPingMessage, buildStatusText } from "./messages.js";
import { generateCategoryImage } from "./imageGen.js";
import { scheduleTimer, clearTimer } from "./timer.js";
import { notifyStaff } from "./staffNotify.js";

export const commandData = [
  new SlashCommandBuilder()
    .setName("deadchat")
    .setDescription("Manually send a dead chat ping with a fact and AI image")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("setrole")
    .setDescription("Set the role to ping for dead chat messages")
    .addRoleOption((o) =>
      o.setName("role").setDescription("The role to ping").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles),

  new SlashCommandBuilder()
    .setName("setchannel")
    .setDescription("Set the channel where dead chat pings are sent")
    .addChannelOption((o) =>
      o.setName("channel").setDescription("The channel to send pings in").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("setstaffchannel")
    .setDescription("Set the private staff channel where next-ping countdowns are posted")
    .addChannelOption((o) =>
      o.setName("channel").setDescription("Your private staff/mod channel").setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

  new SlashCommandBuilder()
    .setName("setcategory")
    .setDescription("Set the fact category used in dead chat pings")
    .addStringOption((o) =>
      o
        .setName("category")
        .setDescription("Pick a fact category")
        .setRequired(true)
        .addChoices(
          { name: "🎲 Random (mix of everything)", value: "random" },
          { name: "😂 Funny", value: "funny" },
          { name: "😱 Horror", value: "horror" },
          { name: "🔬 Science", value: "science" },
          { name: "🤯 Weird", value: "weird" },
          { name: "📜 History", value: "history" },
          { name: "🐾 Animals", value: "animals" },
          { name: "🚀 Space", value: "space" },
          { name: "🍕 Food", value: "food" },
          { name: "🎮 Gaming", value: "gaming" }
        )
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("settimer")
    .setDescription("Set auto dead chat ping timer — any number of minutes, 0 = off")
    .addIntegerOption((o) =>
      o
        .setName("minutes")
        .setDescription("Minutes between pings (e.g. 1, 30, 60, 300) — type 0 to turn off")
        .setRequired(true)
        .setMinValue(0)
        .setMaxValue(10080)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("status")
    .setDescription("Show current Chat Manager settings including next ping countdown")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

  new SlashCommandBuilder()
    .setName("fact")
    .setDescription("Post a random fact with an AI image (no ping)")
    .addStringOption((o) =>
      o
        .setName("category")
        .setDescription("Category to pull the fact from")
        .setRequired(false)
        .addChoices(
          { name: "🎲 Random", value: "random" },
          { name: "😂 Funny", value: "funny" },
          { name: "😱 Horror", value: "horror" },
          { name: "🔬 Science", value: "science" },
          { name: "🤯 Weird", value: "weird" },
          { name: "📜 History", value: "history" },
          { name: "🐾 Animals", value: "animals" },
          { name: "🚀 Space", value: "space" },
          { name: "🍕 Food", value: "food" },
          { name: "🎮 Gaming", value: "gaming" }
        )
    ),

  new SlashCommandBuilder()
    .setName("help")
    .setDescription("Show all available Chat Manager commands"),
].map((c) => c.toJSON());

export async function handleDeadchat(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply();
  const guildId = interaction.guildId!;
  const config = getConfig(guildId);

  const category: FactCategory =
    config.factCategory === "random" ? getRandomCategory() : config.factCategory;
  const fact = getRandomFact(category);
  const message = await buildPingMessage(config.pingRoleId, category, fact, "manual");
  await interaction.editReply(message);
  await notifyStaff(interaction.client, guildId, "manual");
}

export async function handleSetRole(interaction: ChatInputCommandInteraction) {
  const guildId = interaction.guildId!;
  const role = interaction.options.getRole("role", true);
  updateConfig(guildId, { pingRoleId: role.id });
  await interaction.reply({ content: `✅ Ping role set to ${roleMention(role.id)}.`, flags: 64 });
}

export async function handleSetChannel(interaction: ChatInputCommandInteraction) {
  const guildId = interaction.guildId!;
  const channel = interaction.options.getChannel("channel", true);
  if (!(channel instanceof TextChannel)) {
    await interaction.reply({ content: "❌ Please select a text channel.", flags: 64 });
    return;
  }
  const config = updateConfig(guildId, { pingChannelId: channel.id });
  if (config.timerMinutes) scheduleTimer(interaction.client, guildId);
  await interaction.reply({ content: `✅ Ping channel set to <#${channel.id}>.`, flags: 64 });
}

export async function handleSetStaffChannel(interaction: ChatInputCommandInteraction) {
  const guildId = interaction.guildId!;
  const channel = interaction.options.getChannel("channel", true);
  if (!(channel instanceof TextChannel)) {
    await interaction.reply({ content: "❌ Please select a text channel.", flags: 64 });
    return;
  }

  updateConfig(guildId, { staffChannelId: channel.id });

  // Post a welcome message immediately if a timer is already running
  const cfg = getConfig(guildId);
  if (cfg.timerMinutes && cfg.nextPingAt) {
    const ts = Math.floor(cfg.nextPingAt / 1000);
    await channel.send({
      content: [
        `**👮 PokeFanIconZ Hub Chat Manager — Staff Updates Active**`,
        ``,
        `I'll post here every time a dead chat ping fires and show the next scheduled time.`,
        ``,
        `⏰ Timer: every **${cfg.timerMinutes} min**`,
        `🕐 Next ping: <t:${ts}:F> — <t:${ts}:R>`,
      ].join("\n"),
    }).catch(() => {});
  }

  await interaction.reply({
    content: `✅ Staff channel set to <#${channel.id}>. Next-ping countdowns will appear there.`,
    flags: 64,
  });
}

export async function handleSetCategory(interaction: ChatInputCommandInteraction) {
  const guildId = interaction.guildId!;
  const category = interaction.options.getString("category", true) as FactCategory | "random";
  updateConfig(guildId, { factCategory: category });
  const label = category === "random" ? "🎲 Random (mix of everything)" : categoryLabels[category];
  await interaction.reply({ content: `✅ Fact category set to **${label}**.`, flags: 64 });
}

export async function handleSetTimer(interaction: ChatInputCommandInteraction) {
  const guildId = interaction.guildId!;
  const minutes = interaction.options.getInteger("minutes", true);

  if (minutes === 0) {
    clearTimer(guildId);
    updateConfig(guildId, { timerMinutes: null, nextPingAt: null });
    await notifyStaff(interaction.client, guildId, "disabled");
    await interaction.reply({ content: "✅ Auto dead chat timer has been **disabled**.", flags: 64 });
    return;
  }

  const config = getConfig(guildId);
  if (!config.pingChannelId) {
    await interaction.reply({
      content: "❌ Please set a ping channel first with `/setchannel` before enabling the timer.",
      flags: 64,
    });
    return;
  }

  updateConfig(guildId, { timerMinutes: minutes });
  scheduleTimer(interaction.client, guildId);

  const updated = getConfig(guildId);
  await notifyStaff(interaction.client, guildId, "started", updated.nextPingAt ?? undefined);

  let display = `${minutes} minute${minutes !== 1 ? "s" : ""}`;
  if (minutes >= 60 && minutes % 60 === 0) {
    const h = minutes / 60;
    display = `${h} hour${h !== 1 ? "s" : ""}`;
  }

  const nextAt = updated.nextPingAt;
  const nextPart = nextAt
    ? `\n🕐 Next ping: <t:${Math.floor(nextAt / 1000)}:F> (<t:${Math.floor(nextAt / 1000)}:R>)`
    : "";

  await interaction.reply({
    content: `✅ Auto dead chat timer set to every **${display}**.${nextPart}`,
    flags: 64,
  });
}

export async function handleStatus(interaction: ChatInputCommandInteraction) {
  const config = getConfig(interaction.guildId!);
  await interaction.reply({ content: buildStatusText(config), flags: 64 });
}

export async function handleFact(interaction: ChatInputCommandInteraction) {
  await interaction.deferReply();
  const config = getConfig(interaction.guildId!);

  const rawCategory = interaction.options.getString("category") as FactCategory | "random" | null;
  const resolvedCategory = rawCategory ?? config.factCategory;
  const category: FactCategory =
    resolvedCategory === "random" ? getRandomCategory() : resolvedCategory;

  const fact = getRandomFact(category);
  const label = categoryLabels[category];
  const imgBuf = await generateCategoryImage(category);

  const content = [
    `**${label} Fact**`,
    `> ${fact}`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `🤖 PokeFanIconZ Hub Chat Manager`,
  ].join("\n");

  if (imgBuf) {
    const attachment = new AttachmentBuilder(imgBuf, { name: `${category}.png` });
    await interaction.editReply({ content, files: [attachment] });
  } else {
    await interaction.editReply({ content });
  }
}

export async function handleHelp(interaction: ChatInputCommandInteraction) {
  const text = [
    `**🤖 PokeFanIconZ Hub Chat Manager — Commands**`,
    ``,
    `**💥 Dead Chat**`,
    `\`/deadchat\` — Manually fire a dead chat ping with a fact + AI image`,
    `\`/fact [category]\` — Post a fact + AI image without pinging anyone`,
    ``,
    `**⚙️ Setup (Mod only)**`,
    `\`/setrole @role\` — Set which role gets pinged`,
    `\`/setchannel #channel\` — Set where pings are sent`,
    `\`/setstaffchannel #channel\` — Set private staff channel for next-ping countdowns`,
    `\`/setcategory\` — Choose fact type (funny, horror, weird…)`,
    `\`/settimer <minutes>\` — Auto-ping every X minutes (type any number, 0 = off)`,
    ``,
    `**📊 Info**`,
    `\`/status\` — View settings + next ping countdown`,
    `\`/help\` — Show this message`,
    ``,
    `**📂 Fact Categories**`,
    `😂 Funny · 😱 Horror · 🔬 Science · 🤯 Weird · 📜 History`,
    `🐾 Animals · 🚀 Space · 🍕 Food · 🎮 Gaming · 🎲 Random`,
    ``,
    `━━━━━━━━━━━━━━━━━━━━━━`,
    `🤖 PokeFanIconZ Hub Chat Manager`,
  ].join("\n");

  await interaction.reply({ content: text, flags: 64 });
}
