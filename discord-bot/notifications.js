import {
  ChannelType,
  EmbedBuilder,
  MessageFlags,
  PermissionFlagsBits,
  RESTJSONErrorCodes,
} from 'discord.js';
import { findTextChannel, ServerSetupError } from './server-setup.js';

export const notificationGroups = new Map([
  ['gdk:announcement', {
    roleName: 'announcement ping',
    label: 'Announcement Ping',
  }],
  ['gdk:sub-announcement', {
    roleName: 'sub-announcement ping',
    label: 'Sub-Announcement Ping',
  }],
]);

// A decorative symbol or plural spelling shouldn't change the notification audience.
// Match the whole label, so "Sub-Announcement" never qualifies for the main ping.
export function findPingRole(guild, group) {
  const normalize = name => name.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const root = normalize(group.roleName).replace(/ping$/, '');
  const labels = new Set([root, root+'s'].flatMap(name => [name+'ping', name+'pings']));
  const roles = [...guild.roles.cache.values()];
  const main = roles.filter(r => !r.managed && labels.has(normalize(r.name)));
  if (main.length === 1) return main[0];
  if (!main.length) {
    const plain = roles.filter(r => !r.managed && r.permissions?.bitfield === 0n &&
      [root, root+'s'].includes(normalize(r.name)));
    if (plain.length === 1) return plain[0];
  }
  const candidates = roles.filter(r => /announ|ping/.test(normalize(r.name))).map(r => r.name);
  console.warn('Check announcement role names:', JSON.stringify(candidates));
  throw new ServerSetupError('Set up exactly one role named “' + group.label + '”.');
}

export async function removeOldWelcomeNotificationPanel(guild) {
  const channel = guild.channels.cache.find((entry) =>
    entry.name === 'welcome-in' &&
    (entry.type === ChannelType.GuildText || entry.type === ChannelType.GuildAnnouncement));
  if (!channel) return false;

  const botMember = guild.members.me ?? await guild.members.fetchMe();
  if (!channel.permissionsFor(botMember)?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory])) {
    throw new ServerSetupError('Give GDK AI View Channel and Read Message History in #welcome-in to clear its old notification panel.');
  }

  let before;
  for (;;) {
    const history = await channel.messages.fetch({ limit: 100, before, cache: false });
    const panel = history.find((message) => {
      if (message.author.id !== botMember.id || message.embeds[0]?.title !== 'GD Kingdom Notifications') return false;
      const ids = new Set(message.components.flatMap((row) => row.components?.map((button) => button.customId) ?? []));
      return ids.has('gdk:announcement') && ids.has('gdk:sub-announcement');
    });
    if (panel) {
      try {
        await panel.delete();
      } catch (error) {
        if (error.code !== RESTJSONErrorCodes.UnknownMessage) throw error;
      }
      return true;
    }
    if (history.size < 100) return false;
    before = history.lastKey();
  }
}

export async function runAnnouncement(interaction) {
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const title = interaction.options.getString('title', true).trim();
  const description = interaction.options.getString('message', true).trim();
  const group = notificationGroups.get(interaction.options.getString('audience', true));
  if (!title || !description || !group) {
    return interaction.editReply('Choose a ping role and enter a title and message.');
  }

  const channel = findTextChannel(interaction.guild.channels.cache, 'announcements');
  const role = findPingRole(interaction.guild, group);
  if (!role.mentionable && !channel.permissionsFor(interaction.guild.members.me)?.has(PermissionFlagsBits.MentionEveryone)) {
    throw new ServerSetupError(`GDK AI needs permission to mention “${role.name}” in #announcements.`);
  }

  const embed = new EmbedBuilder()
    .setAuthor({ name: `📣 GD Kingdom · ${group.label}` })
    .setTitle(title)
    .setDescription(description)
    .setColor(0x24b7b0)
    .setTimestamp();

  const message = await channel.send({
    content: `<@&${role.id}>`,
    embeds: [embed],
    allowedMentions: { roles: [role.id], parse: [] },
  });
  return interaction.editReply(`✅ Posted in #announcements. [View your update](${message.url})`);
}
