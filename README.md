# 🤖 PokeFanIconZ Hub's Chat Manager v3

Dead chat revival bot — plain text, AI-generated images, custom minute timers, staff countdown channel.

## Bot Invite Link
```
https://discord.com/oauth2/authorize?client_id=1513148263749124207&permissions=2147634176&scope=bot%20applications.commands
```

---

## Commands

| Command | Description | Who |
|---|---|---|
| `/deadchat` | Fire a dead chat ping + AI image | Mods |
| `/fact [category]` | Post a fact + AI image, no ping | Everyone |
| `/setrole @role` | Set which role gets pinged | Mods |
| `/setchannel #channel` | Set where pings are sent | Mods |
| `/setstaffchannel #channel` | Set private staff channel for next-ping countdowns | Mods |
| `/setcategory` | Choose fact type | Mods |
| `/settimer <minutes>` | Auto-ping every X min — type any number, 0 = off | Mods |
| `/status` | View settings + next ping countdown | Mods |
| `/help` | Show all commands | Everyone |

**Timer examples:** `/settimer minutes:1` · `/settimer minutes:30` · `/settimer minutes:60` · `/settimer minutes:0` (off)

## Staff Channel Feature
Set `/setstaffchannel` to a private mod/staff channel. The bot will post there:
- ✅ When each auto ping fires + exact time of the **next** ping
- ⏰ When a timer is started/changed (with next ping timestamp)
- 📢 When a manual `/deadchat` ping is sent
- 🔕 When the timer is disabled

Discord's live `<t:UNIX:R>` timestamps show countdowns like **"in 47 minutes"** that update in real time.

## Fact Categories
😂 Funny · 😱 Horror · 🔬 Science · 🤯 Weird · 📜 History
🐾 Animals · 🚀 Space · 🍕 Food · 🎮 Gaming · 🎲 Random

---

## Deploy on Railway

### 1. Add bot to server
Use the invite link above — grant **Send Messages**, **Mention Roles**, **Embed Links**, and **Use Application Commands**.

### 2. Deploy to Railway

**Option A — GitHub**
1. Push this folder to a GitHub repo
2. railway.app → **New Project** → **Deploy from GitHub repo**
3. In your service → **Variables** → add:
   - `DISCORD_BOT_TOKEN` = your token
   - `DISCORD_CLIENT_ID` = `1513148263749124207`
4. Railway reads `railway.json` and runs `npm install && npm run build` then `npm start` automatically ✅

**Option B — Railway CLI**
```bash
npm install -g @railway/cli
railway login
railway init
railway up
railway variables set DISCORD_BOT_TOKEN=your_token_here
railway variables set DISCORD_CLIENT_ID=1513148263749124207
```

### 3. Done!
Bot comes online, deploys 9 slash commands globally, and is ready to use.

---

## Run Locally
```bash
npm install
cp .env.example .env
# Fill in DISCORD_BOT_TOKEN in .env
npm run dev
```

> **Note:** Settings (role, channel, timer) reset on restart since they're stored in memory.
> For persistence across restarts, add a Railway PostgreSQL addon and save configs to a database.
