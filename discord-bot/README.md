# GDK AI Discord bot

## Update your existing bot

1. Press **Ctrl+C** in the old bot's Command Prompt to stop it.
2. Extract the new ZIP to a temporary folder. Open the extracted folder that contains `bot.js`.
3. Copy everything, including the **assets** folder, into your existing bot folder and choose **Replace the files in the destination**. Keep your existing `.env` and `gdk-chat.sqlite` in that folder.
4. In **Discord Developer Portal → GDK AI → Bot → Privileged Gateway Intents**, turn on **Server Members Intent** and save. This lets the bot see new joins and count human members.
5. Double-click **Start-GDK-Bot.cmd** in your bot folder. You can also open Command Prompt in that folder and run `npm start`.
6. For `/gdk profile`, copy **GDK_PROFILE_API_KEY** from the GD Kingdom **game-server → Variables** tab on Railway into your bot’s local `.env` and restart. Keep the value private.
7. Look for **GDK AI is online** in the terminal. The bot posts missing guides and edits existing guides when their content changes.

## Run the bot on Railway

Deploy the Dockerfile in a separate worker service with a volume mounted at `/data`. Disable Serverless so the bot stays connected to Discord. Add `DISCORD_TOKEN` and `DISCORD_GUILD_ID` under the bot service's **Variables**. If it shares a Railway project with `game-server`, set `GDK_PROFILE_API_KEY` to `${{game-server.GDK_PROFILE_API_KEY}}`.

To move existing chat XP, stop the Windows bot before copying `gdk-chat.sqlite` to the root of the worker's volume. The worker waits for both Discord variables and `/data/gdk-chat.sqlite`. Redeploy after uploading the database, then look for **GDK AI is online.** in the service logs. Use one running copy of the bot so commands and XP are handled once.

## YouTube announcements

The official Railway bot watches @GDKINGDOMs from 22 December 2026 at 13:20:30 UTC+7. It ignores the five videos already public then, including the scheduled SOCIETY premiere. YouTube title and description edits cannot create a second announcement.

Keep the original #media-content text or announcement channel. Delivery is pinned to channel ID 1584438338096730214. GDK AI needs View Channel, Send Messages, Embed Links and Read Message History there. It posts without role or everyone mentions. A premiere uses a local countdown and changes in place when YouTube reports a new status. If scheduling metadata is unavailable, the bot sends a regular watch link and checks again.

Keep the bot's Railway domain enabled for signed YouTube WebSub notifications. The public uploads feed is also checked every 45 seconds, with backoff during failures. If both Atom feeds are down, the bot checks YouTube's public uploads playlist and verifies publication dates on video pages before accepting a new ID. Delivery depends on when YouTube publishes the event or updates its feeds. Keep `/data/gdk-youtube.sqlite` with the volume across restarts. It contains delivery receipts and a private subscription key. Check the bot's Railway logs for `[media]` to confirm the destination, feed and subscription. Run `node --test test/*.test.js` to simulate delivery locally without posting to Discord.

## Discord server setup

- In **Server Settings → Roles**, move **GDK AI** above **unverified** and **verified**. GDK AI needs **Manage Roles**.
- Keep **GDK AI** above the existing **Level 1, 5, 10, 15, 20, 30, 40, 50, 60**, and **Level 70 (MAX)** roles. The bot finds them by name and awards them at their milestones. Keep these as ordinary member roles.
- In **#verify → Edit Channel → Permissions**, let **unverified** members **View Channel** and **Read Message History** so they can use the verification button. To hide **#verify** after verification, deny **View Channel** for **@everyone** and allow it for **unverified** and the bot.
- In **#bot-cmds**, allow members to **View Channel** and **Use Application Commands**. Allow GDK AI to **Send Messages** and **Embed Links** there. Members with **unverified** must use the verification button before running GDK commands.
- In **#verify**, the rules channel, and **#welcome-in**, give GDK AI **View Channel**, **Read Message History**, **Send Messages**, and **Embed Links**. Allow **Attach Files** in the rules and welcome channels so both banners display. If **#welcome-in** is absent, welcome messages use **#hello**.
- Give GDK AI **Manage Messages** in **#verify** so it can delete new ordinary chat messages while members verify.
- In **#roles-requirements**, allow GDK AI to view the channel, read message history, and post the guide. It shows the server’s staff, community, level, and opt-in ping roles. It uses **#role-requirements** if that is the channel’s name.
- If Arcane still posts welcomes, turn off its welcome messages to use the GDK AI embed for each join.

The bot posts or refreshes the verification panel and the six server rules on startup. It uses Discord's configured Rules channel if set and places the custom rules banner above the rules. New human members get **unverified** after accepting Discord's server rules if Rules Screening is enabled. In **#verify**, they click **Verify me** to switch their own roles. When a human member joins, the welcome embed uses their avatar, the game banner, and the current server count excluding bots.

Members choose their announcement pings through Discord Onboarding. For `/gdk-mod announce`, give the bot access to `#announcements`, plus permission to send embeds and mention the selected role. Staff with **Moderate Members** can see `/gdk-mod` by default. If your **Moderator** role has a custom permission setup, allow that role to use `/gdk-mod` under **Server Settings → Integrations → GDK AI**.

The role guide describes the staff review for **Artist** and the YouTube thresholds for **Youtuber**. It shows **No-life** as unavailable.

## Commands

### Support tickets

Click **Open ticket** in **#tickets**. Choose a topic, write a title (5–96 characters) and describe what happened (20–1,600 characters). You can attach up to three PNG, JPG, WebP or GIF screenshots of up to 8 MB each. Remove private details before submitting. If the form needs a correction, **Edit report** restores the text for up to 10 minutes while the bot is running. Reattach any images you want to include.

GDK AI creates a private room only after it accepts the report. The opening message shows the topic, title, description, member, screenshots and a live countdown. Replies from either side reset the timer to 24 hours. A member can have one open ticket. Clicking again links to the same channel. The bot pins the report when it has **Pin Messages**.

Staff can run **`/gdk-mod close-ticket`** inside a ticket, then choose **Close ticket** or **Keep open** on the private confirmation. Manual closure and inactivity closure delete the temporary channel. Discord's audit log records the closing reason. The bot stores the report text, IDs and times in SQLite until the ticket closes. It sends screenshots to the private channel and keeps them out of SQLite. It checks Discord history for missed replies before expiring a ticket.

Give GDK AI **Manage Channels**, **View Channel**, **Read Message History**, **Send Messages**, and **Embed Links** on its server role. Enable **Attach Files** for screenshots. Discord administrators and the server owner have access. The bot also admits the **Moderator**, **Administrator**, and **Head-Admin** roles and staff roles with **Moderate Members**. If a named staff role lacks that permission, give it access to **/gdk-mod** in Discord's integration settings.

| Command | What it does |
| --- | --- |
| `/gdk ping` | Checks that GDK AI is online. |
| `/gdk play` | Opens the live GD Kingdom gacha screen. |
| `/gdk status` | Checks whether the game website responds to an HTTP request. |
| `/gdk profile member:@name` | Shows the shared game level, Card Index, campaign, and best card. Omit the member to look up yourself. |
| `/gdk kingdom member:@name` | Shows the shared Kingdom stars, tower level, and land level. Omit the member to look up yourself. |
| `/gdk level` | Shows server placement, level, a progress image, messages sent, and total chat XP. Select a member to view their level. |
| `/gdk leaderboard` | Shows the top ten chat XP totals for the server. |
| **Verify me** button | Switches your account from **unverified** to **verified** in `#verify`. |
| `/gdk-mod announce` | Moderators run this in `#bot-cmds` to post in `#announcements` and ping the chosen group. |

Successful profile, Kingdom, rank, and leaderboard lookups are public in **#bot-cmds**, with Discord’s command header showing who ran the command. Private or unavailable profiles receive a message visible only to the requester. Website sharing settings apply to every lookup. The bot registers the website’s coin, gem, mana, and star images as application emojis when it starts, and uses standard symbols if the custom emojis are unavailable.

## Chat XP and ranks

GDK AI awards 18–26 XP per person at most once every 60 seconds in eligible chat channels. Verification, bot commands, rules, welcomes, and announcement channels do not award XP. Level announcements appear in `#bot-cmds` when someone earns a milestone role.

The **Messages sent** total counts human messages the bot sees, including regular chat in `#bot-cmds`. It excludes `#verify`, bot and webhook posts, slash commands, and system messages. At startup the bot imports retained history from the text channels and public threads it can read, with **View Channel** and **Read Message History**. Messages deleted before the bot saw them and history in inaccessible channels cannot be recovered. The history import does not award backdated XP. Server placement follows the leaderboard's XP order.

| Level | Total XP |
| --- | ---: |
| 1 | 100 |
| 5 | 850 |
| 10 | 3,100 |
| 20 | 14,225 |
| 35 | 52,325 |
| 50 | 132,350 |
| 70 | 348,250 |

The XP required for each new level rises by 35 XP per level through Level 5, by 70 through Level 10, by 95 through Level 20, by 125 through Level 35, by 240 through Level 50, and by 360 through Level 70. At the cap, total XP and messages keep tracking. The bot saves both in `gdk-chat.sqlite` beside `bot.js`. Keep that file when updating or moving the bot. If Arcane also awards your level roles, turn off its leveling feature when switching over.

## Start in Command Prompt

Open the folder containing `package.json` in File Explorer. Click its address bar, type `cmd`, and press Enter. Run `npm ci` the first time you install the bot or after a dependency update. Run `npm start` each time you want to start it.

## Environment for a fresh install

Install [Node.js 24 LTS](https://nodejs.org/en/download/) (24.17 or newer). In the bot folder, copy `.env.example` to `.env` and open it locally.

```bat
copy .env.example .env
notepad .env
```

| Setting | Value |
| --- | --- |
| `DISCORD_TOKEN` | Your private replacement bot token from **Developer Portal → GDK AI → Bot**. |
| `DISCORD_GUILD_ID` | Your Discord server ID. Enable **User Settings → Advanced → Developer Mode**, then right-click the server icon and choose **Copy Server ID**. |
| `GDK_GAME_URL` | Optional HTTPS override. Leave blank to use the live GD Kingdom gacha link. |
| `GDK_PROFILE_API_KEY` | Private Railway game-server variable for `/gdk profile`. Use the value from the game server serving `GDK_GAME_URL`. |

To add the app to a fresh server, use **Discord Developer Portal → Installation → Guild Install** with the `bot` and `applications.commands` scopes, then open the install link. Leave **Requires OAuth2 Code Grant** off and **Interactions Endpoint URL** blank for this Gateway bot.

For a local run, keep the bot's terminal open. For a persistent host, set the same environment variables on the host, install dependencies with `npm ci`, and use `npm start` as the start command.
