import {
  Client,
  GatewayIntentBits,
  Events,
  REST,
  Routes,
  ChatInputCommandInteraction,
  MessageFlags,
} from "discord.js";
import { commandData } from "./commands.js";
import {
  handleDeadchat,
  handleSetRole,
  handleSetChannel,
  handleSetStaffChannel,
  handleSetCategory,
  handleSetTimer,
  handleStatus,
  handleFact,
  handleHelp,
} from "./commands.js";

const TOKEN = process.env.DISCORD_BOT_TOKEN;
const CLIENT_ID = process.env.DISCORD_CLIENT_ID;

if (!TOKEN || !CLIENT_ID) {
  console.error("❌ Missing DISCORD_BOT_TOKEN or DISCORD_CLIENT_ID environment variables.");
  process.exit(1);
}

async function deployCommands(): Promise<void> {
  const rest = new REST({ version: "10" }).setToken(TOKEN!);
  console.log("🔄 Deploying slash commands...");
  await rest.put(Routes.applicationCommands(CLIENT_ID!), { body: commandData });
  console.log(`✅ Deployed ${commandData.length} slash commands globally.`);
}

async function main(): Promise<void> {
  await deployCommands();

  const client = new Client({ intents: [GatewayIntentBits.Guilds] });

  client.once(Events.ClientReady, (c) => {
    console.log(`✅ Logged in as ${c.user.tag}`);
    console.log(`🤖 PokeFanIconZ Hub's Chat Manager is online!`);
  });

  client.on(Events.InteractionCreate, async (interaction) => {
    if (!interaction.isChatInputCommand()) return;
    const cmd = interaction as ChatInputCommandInteraction;

    try {
      switch (cmd.commandName) {
        case "deadchat":        await handleDeadchat(cmd);        break;
        case "setrole":         await handleSetRole(cmd);         break;
        case "setchannel":      await handleSetChannel(cmd);      break;
        case "setstaffchannel": await handleSetStaffChannel(cmd); break;
        case "setcategory":     await handleSetCategory(cmd);     break;
        case "settimer":        await handleSetTimer(cmd);        break;
        case "status":          await handleStatus(cmd);          break;
        case "fact":            await handleFact(cmd);            break;
        case "help":            await handleHelp(cmd);            break;
        default:
          console.warn(`Unknown command: ${cmd.commandName}`);
      }
    } catch (err) {
      console.error(`Error handling /${cmd.commandName}:`, err);
      const msg = { content: "❌ Something went wrong. Please try again.", flags: MessageFlags.Ephemeral };
      if (cmd.deferred || cmd.replied) {
        await cmd.editReply(msg).catch(() => {});
      } else {
        await cmd.reply(msg).catch(() => {});
      }
    }
  });

  await client.login(TOKEN);
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
