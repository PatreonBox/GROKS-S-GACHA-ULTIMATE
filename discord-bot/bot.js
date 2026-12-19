import { oldPickerId, pickerId, pickGames, showPickerId, syncLikers } from './liker-roles.js';
import { announceLikers } from './liker-announcement.js';
import { Client, Events, GatewayIntentBits, MessageFlags, Partials, PermissionFlagsBits } from 'discord.js';
import { syncChatHistory } from './chat-activity.js';
import { ChatProgressStore } from './chat-progress.js';
import { gdkCommand, gdkModCommand, runGdkCommand, runGdkModCommand } from './commands.js';
import { syncGameEmojis } from './game-emojis.js';
import { recordChatMessage } from './levels.js';
import { removeOldWelcomeNotificationPanel } from './notifications.js';
import { markNewMemberUnverified, removeVerificationChat, runVerification, sendWelcome, syncVerificationPanel, verificationButtonId } from './onboarding.js';
import { roleGuidePagePrefix, showRoleGuidePage, syncRoleRequirements } from './role-requirements.js';
import { syncRulesPanel } from './rules.js';
import { ServerSetupError } from './server-setup.js';
import { SupportTickets, ticketInteraction } from './tickets.js';

const token = process.env.DISCORD_TOKEN?.trim();
const guildId = process.env.DISCORD_GUILD_ID?.trim();
const gameUrlValue = process.env.GDK_GAME_URL?.trim() ||
  'https://game-server-production-90e01e27.up.railway.app/#gacha/mine';
const gameUrl = URL.parse(gameUrlValue);

if (!token) {
  console.error('Set DISCORD_TOKEN in .env using your new bot token.');
  process.exit(1);
}

if (!guildId || !/^\d{17,20}$/.test(guildId)) {
  console.error('Set DISCORD_GUILD_ID to your numeric Discord server ID.');
  process.exit(1);
}

if (gameUrl?.protocol !== 'https:' || gameUrl.username || gameUrl.password || gameUrl.href.length > 512) {
  console.error('Set GDK_GAME_URL to the public HTTPS address of your game, or leave it blank.');
  process.exit(1);
}

let chatProgress;
try {
  chatProgress = new ChatProgressStore();
} catch (error) {
  console.error('Could not open the chat XP database.', describeError(error));
  if (process.env.RAILWAY_VOLUME_MOUNT_PATH) process.exit(1);
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages],
  partials: [Partials.Message],
});
const tickets = chatProgress && new SupportTickets(chatProgress.tickets);
let staffCommandReady = false;

export function supportReady() {
  return Boolean(client.isReady() && tickets?.entranceReady && staffCommandReady);
}

let roleGuideUpdate = Promise.resolve();
let roleGuideTimer;

function refreshRoleGuide(guild) {
  const update = roleGuideUpdate.then(() => syncRoleRequirements(guild));
  roleGuideUpdate = update.catch(() => {});
  return update;
}

function queueRoleGuideRefresh(role) {
  if (role.guild.id !== guildId) return;
  clearTimeout(roleGuideTimer);
  roleGuideTimer = setTimeout(() => {
    refreshRoleGuide(role.guild).catch((error) => {
      console.error('Could not refresh the role requirements guide.', describeError(error));
    });
  }, 1500);
}

client.on(Events.Error, (error) => {
  console.error('Discord connection error', error.code ?? error.name);
});

client.once(Events.ClientReady, async (readyClient) => {
  console.log(`${readyClient.user.tag} is online.`);
  syncGameEmojis(readyClient.application).catch((error) => {
    console.warn('Could not sync the GD Kingdom app emojis.', describeError(error));
  });
  await Promise.all([gdkCommand, gdkModCommand].map(async (command) => {
    try {
      // Discord updates an existing guild command with the same name.
      const registered = await readyClient.application.commands.create(command, guildId);
      if (command.name === 'gdk-mod') staffCommandReady = registered.options.some((option) => option.name === 'close-ticket');
      console.log(`Registered /${command.name}.`);
    } catch (error) {
      console.error(`Could not register /${command.name}.`, describeError(error));
    }
  }));

  try {
    const guild = await readyClient.guilds.fetch(guildId);
    if (process.env.RAILWAY_VOLUME_MOUNT_PATH && guild.id === '1575128305231859732') {
      import('./server-emojis.js')
        .then(({ installReactions }) => installReactions(guild, process.env.RAILWAY_VOLUME_MOUNT_PATH))
        .catch(error => console.warn('[GDK pack] install failed', error.code || error.name));
    }
    tickets?.start(guild).catch((error) => console.error('Could not start support tickets.', describeError(error)));
    if (chatProgress) {
      const store = chatProgress.gameRoles;
      syncLikers(guild, store).then(async () => {
        if (process.env.RAILWAY_VOLUME_MOUNT_PATH && guild.id === '1575128305231859732') {
          await announceLikers(guild, store);
        }
      }).catch(error => console.error('Could not prepare game roles or announcement.', describeError(error)));
    }
    const moderator = guild.roles.cache.find((role) => role.name.toLowerCase() === 'moderator');
    if (moderator && !moderator.permissions.has(PermissionFlagsBits.ModerateMembers)) {
      console.warn('The Moderator role needs Moderate Members or a /gdk-mod permission override in Discord Integrations.');
    }
    if (chatProgress) {
      syncChatHistory(guild, chatProgress).then((unreadable) => {
        console.log(unreadable ? `Message history synced with ${unreadable} unavailable sources.` : 'Message history synced.');
      }).catch((error) => {
        chatProgress.historyStatus = 'partial';
        console.error('Could not sync server message history.', describeError(error));
      });
    }
    const [cleanup, verification, rules, roleGuide] = await Promise.allSettled([
      removeOldWelcomeNotificationPanel(guild),
      syncVerificationPanel(guild),
      syncRulesPanel(guild),
      refreshRoleGuide(guild),
    ]);
    if (cleanup.status === 'rejected') {
      console.error('Could not clear the old notification panel in #welcome-in.', describeError(cleanup.reason));
    } else if (cleanup.value) {
      console.log('Removed the old notification panel from #welcome-in.');
    }
    if (verification.status === 'rejected') {
      console.error('Could not set up the #verify panel.', describeError(verification.reason));
    } else {
      console.log('Verification button ready in #verify.');
    }
    if (rules.status === 'rejected') {
      console.error('Could not post the GDKingdom rules.', describeError(rules.reason));
    }
    if (roleGuide.status === 'rejected') {
      console.error('Could not post the role requirements guide.', describeError(roleGuide.reason));
    }
  } catch (error) {
    console.error('Could not set up the server panels.', describeError(error));
  }
});

client.on(Events.GuildRoleCreate, queueRoleGuideRefresh);
client.on(Events.GuildRoleUpdate, (_previous, role) => queueRoleGuideRefresh(role));
client.on(Events.GuildRoleDelete, queueRoleGuideRefresh);

client.on(Events.ChannelDelete, (channel) => {
  if (channel.guildId === guildId) tickets?.onChannelDelete(channel);
});
client.on(Events.MessageDelete, (message) => {
  if (message.guildId === guildId) tickets?.onMessageDelete(message);
});
client.on(Events.ShardResume, () => {
  if (tickets) tickets.fullSync = true;
});

client.on(Events.GuildMemberAdd, async (member) => {
  if (member.guild.id !== guildId || member.user.bot) return;
  const [role, welcome] = await Promise.allSettled([markNewMemberUnverified(member), sendWelcome(member)]);
  if (role.status === 'rejected') {
    console.error('Could not give the new member the unverified role.', describeError(role.reason));
  }
  if (welcome.status === 'rejected') {
    console.error('Could not send the welcome embed.', describeError(welcome.reason));
  }
});

client.on(Events.GuildMemberUpdate, async (previous, member) => {
  if (member.guild.id !== guildId || member.user.bot || previous.pending !== true || member.pending !== false) return;
  try {
    await markNewMemberUnverified(member);
  } catch (error) {
    console.error('Could not give the new member the unverified role.', describeError(error));
  }
});

client.on(Events.MessageCreate, async (message) => {
  if (message.guildId !== guildId) return;
  if (message.channel?.name === 'verify') {
    try {
      await removeVerificationChat(message);
    } catch (error) {
      console.error('Could not remove regular chat from #verify.', describeError(error));
    }
    return;
  }
  if (!chatProgress) return;
  try {
    tickets.onMessage(message);
    await recordChatMessage(message, chatProgress);
  } catch (error) {
    console.error('Could not finish recording chat progress.', describeError(error));
  }
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (interaction.guildId !== guildId || !interaction.inCachedGuild()) return;

  try {
    if ((interaction.isStringSelectMenu() && [pickerId, oldPickerId].includes(interaction.customId)) ||
        (interaction.isButton() && interaction.customId === showPickerId)) {
      await pickGames(interaction, gameUrl.href);
    } else if (interaction.isChatInputCommand() && interaction.commandName === 'gdk') {
      await runGdkCommand(interaction, gameUrl.href, chatProgress);
    } else if (interaction.isChatInputCommand() && interaction.commandName === 'gdk-mod') {
      await runGdkModCommand(interaction, tickets);
    } else if ((interaction.isButton() || interaction.isModalSubmit()) && interaction.customId.startsWith('gdk:ticket:')) {
      await ticketInteraction(interaction, tickets);
    } else if (interaction.isButton() && interaction.customId === verificationButtonId) {
      await runVerification(interaction);
    } else if (interaction.isButton() && interaction.customId.startsWith(roleGuidePagePrefix)) {
      await showRoleGuidePage(interaction);
    }
  } catch (error) {
    const setupIssue = error instanceof ServerSetupError;
    console.error('Could not complete the GDK interaction.', describeError(error));
    const content = setupIssue ? error.message : 'I couldn’t complete that action. Try again in a moment.';
    if (interaction.deferred && !interaction.replied) {
      await interaction.editReply({ content, allowedMentions: { parse: [] } }).catch(() => {});
    } else if (!interaction.replied) {
      await interaction.reply({
        content,
        flags: MessageFlags.Ephemeral,
        allowedMentions: { parse: [] },
      }).catch(() => {});
    }
  }
});

function describeError(error) {
  return error instanceof ServerSetupError ? error.message : error.code ?? error.name;
}

try {
  await client.login(token);
} catch (error) {
  if (error.code === 4014 || error.message === 'Used disallowed intents') {
    console.error('Turn on Server Members Intent in Developer Portal → GDK AI → Bot, then restart.');
  } else {
    console.error('Discord login failed. Check the bot token and your connection.', describeError(error));
  }
  process.exitCode = 1;
  chatProgress?.close();
  await client.destroy();
}
