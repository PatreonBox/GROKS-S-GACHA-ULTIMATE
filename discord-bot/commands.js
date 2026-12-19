import { pickGames } from './liker-roles.js';
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  MessageFlags,
  PermissionFlagsBits,
  SlashCommandBuilder,
} from 'discord.js';
import { runGameProfile } from './game-profile.js';
import { runLeaderboard, runLevel } from './levels.js';
import { notificationGroups, runAnnouncement } from './notifications.js';
import { findTextChannel, isUnverified } from './server-setup.js';

export const gdkCommand = new SlashCommandBuilder()
  .setName('gdk')
  .setDescription('GD Kingdom profiles, chat levels, and game links')
  .addSubcommand((command) => command
    .setName('roles')
    .setDescription('Pick or remove your game Liker roles and badges'))
  .addSubcommand((command) => command
    .setName('ping')
    .setDescription('🟢 Check whether GDK AI is responding'))
  .addSubcommand((command) => command
    .setName('play')
    .setDescription('🎮 Open GD Kingdom at the gacha screen'))
  .addSubcommand((command) => command
    .setName('status')
    .setDescription('🌐 Check whether the GD Kingdom website is responding'))
  .addSubcommand((command) => command
    .setName('profile')
    .setDescription('🃏 Show a shared GD Kingdom game profile and best card')
    .addUserOption((option) => option
      .setName('member')
      .setDescription('Choose a member or leave blank to look up your own profile')))
  .addSubcommand((command) => command
    .setName('kingdom')
    .setDescription('🏰 Show a member’s shared Kingdom stars, tower, and land')
    .addUserOption((option) => option
      .setName('member')
      .setDescription('Choose a member or leave blank to look up your own Kingdom')))
  .addSubcommand((command) => command
    .setName('level')
    .setDescription('🏅 See a member’s chat level, XP progress, and message count')
    .addUserOption((option) => option
      .setName('member')
      .setDescription('Choose a member or leave blank to see your own level')))
  .addSubcommand((command) => command
    .setName('leaderboard')
    .setDescription('🏆 See the top ten members by chat XP'))
  .toJSON();

export const gdkModCommand = new SlashCommandBuilder()
  .setName('gdk-mod')
  .setDescription('GD Kingdom staff commands')
  .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
  .addSubcommand((command) => command
    .setName('close-ticket')
    .setDescription('🔒 Close this private support ticket after confirming'))
  .addSubcommand((command) => command
    .setName('announce')
    .setDescription('📣 Post a GD Kingdom update and ping one notification role')
    .addStringOption((option) => option
      .setName('audience')
      .setDescription('Choose which subscribers to notify')
      .addChoices(...Array.from(notificationGroups, ([value, group]) => ({ name: group.label, value })))
      .setRequired(true))
    .addStringOption((option) => option
      .setName('title')
      .setDescription('Title of this update')
      .setMaxLength(100)
      .setRequired(true))
    .addStringOption((option) => option
      .setName('message')
      .setDescription('What players should know')
      .setMaxLength(1800)
      .setRequired(true)))
  .toJSON();

export async function runGdkCommand(interaction, gameUrl, chatProgress) {
  const command = interaction.options.getSubcommand();
  if (isUnverified(interaction.member)) {
    return interaction.reply({
      content: 'Click **Verify me** in #verify to unlock GDK commands.',
      flags: MessageFlags.Ephemeral,
    });
  }

  const channel = findTextChannel(interaction.guild.channels.cache, 'bot-cmds');
  if (interaction.channelId !== channel.id) {
    return interaction.reply({
      content: `Use GDK commands in <#${channel.id}>.`,
      flags: MessageFlags.Ephemeral,
    });
  }

  switch (command) {
    case 'roles': return pickGames(interaction, gameUrl);
    case 'ping':
      return interaction.reply({
        content: '🟢 **GDK AI is online!**',
      });

    case 'play': {
      const button = new ButtonBuilder()
        .setLabel('Play GD Kingdom')
        .setEmoji('🎮')
        .setStyle(ButtonStyle.Link)
        .setURL(gameUrl);

      return interaction.reply({
        content: 'Open GD Kingdom’s gacha screen.',
        components: [new ActionRowBuilder().addComponents(button)],
      });
    }

    case 'status': {
      await interaction.deferReply();
      let status = '🔴 GD Kingdom didn’t respond to the website check.';
      try {
        const response = await fetch(gameUrl, { signal: AbortSignal.timeout(5000) });
        status = response.ok
          ? '🟢 **GD Kingdom is online.** The website is responding.'
          : `🟠 The GD Kingdom website returned HTTP ${response.status}.`;
        await response.body?.cancel();
      } catch {
        // A timeout or connection failure keeps the default status above.
      }
      return interaction.editReply(status);
    }

    case 'profile':
    case 'kingdom':
      return runGameProfile(interaction, gameUrl, command);

    case 'rank':
      return interaction.reply({ content: '🏅 Use `/gdk level` to see your chat level and XP.', flags: MessageFlags.Ephemeral });

    case 'level':
    case 'leaderboard':
      if (!chatProgress) {
        return interaction.reply({
          content: '⚠️ Chat levels are temporarily unavailable.',
          flags: MessageFlags.Ephemeral,
        });
      }
      return command === 'level' ? runLevel(interaction, chatProgress) : runLeaderboard(interaction, chatProgress);

    default:
      return interaction.reply({ content: 'This GDK command has moved. Reopen the command picker for the current list.', flags: MessageFlags.Ephemeral });
  }
}

export async function runGdkModCommand(interaction, tickets) {
  if (interaction.options.getSubcommand() === 'close-ticket') {
    if (tickets) return tickets.requestClose(interaction);
    return interaction.reply({ content: 'Ticket storage is temporarily unavailable.', flags: MessageFlags.Ephemeral });
  }
  const member = interaction.member;
  const isModerator = interaction.memberPermissions?.has(PermissionFlagsBits.ModerateMembers) ||
    member.roles.cache.some((role) => role.name.toLowerCase() === 'moderator');
  if (!isModerator || isUnverified(member)) {
    return interaction.reply({ content: 'GDK staff commands are for moderators.', flags: MessageFlags.Ephemeral });
  }

  const channel = findTextChannel(interaction.guild.channels.cache, 'bot-cmds');
  if (interaction.channelId !== channel.id) {
    return interaction.reply({ content: `Use GDK staff commands in <#${channel.id}>.`, flags: MessageFlags.Ephemeral });
  }

  if (interaction.options.getSubcommand() === 'announce') return runAnnouncement(interaction);
}
