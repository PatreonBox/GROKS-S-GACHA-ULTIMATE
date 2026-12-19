import { readFileSync } from 'node:fs';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionFlagsBits as Permissions } from 'discord.js';
import { gameMenu, games, requireGameRoles, showPickerId } from './liker-roles.js';
import { notificationGroups } from './notifications.js';
import { findServerRole, findTextChannel, ServerSetupError } from './server-setup.js';

export async function announceLikers(guild, store) {
  const receipt = store.announcement(guild.id);
  if (receipt?.message) return;
  requireGameRoles(guild);
  const channel = findTextChannel(guild.channels.cache, 'announcements');
  const ping = findServerRole(guild, notificationGroups.get('gdk:announcement').roleName);
  const me = guild.members.me ?? await guild.members.fetchMe();
  const permissions = channel.permissionsFor(me);
  if (!permissions?.has([Permissions.ViewChannel, Permissions.ReadMessageHistory])) {
    throw new ServerSetupError('GDK AI needs to read #announcements before posting the game picker.');
  }
  // Recover a lost send response without ever auto-repeating an ambiguous ping.
  const history = await channel.messages.fetch({ limit: 100, cache: false });
  const existing = history.find(m => m.author.id === me.id &&
    m.components.some(row => row.components?.some(c => c.customId === showPickerId)));
  if (existing) {
    store.reserve(guild.id);
    store.sent(guild.id, existing.id);
    console.log('GDK game announcement already present:', existing.url);
    return;
  }
  if (receipt) throw new ServerSetupError('Check the pending game announcement manually before retrying.');
  if (!permissions.has([Permissions.SendMessages, Permissions.EmbedLinks, Permissions.AttachFiles]) ||
      (!ping.mentionable && !permissions.has(Permissions.MentionEveryone))) {
    throw new ServerSetupError('Check Send Messages, Embed Links, Attach Files and Announcement Ping in #announcements.');
  }
  const file = 'liker-games.png';
  const button = new ButtonBuilder().setCustomId(showPickerId).setLabel('My selection').setStyle(ButtonStyle.Secondary);
  const embed = new EmbedBuilder().setColor(0x29ceff).setTitle('What’s your GDK main?')
    .setDescription('Select **one** game below. Your pick replaces your other Liker roles.')
    .setImage('attachment://' + file);
  const payload = {
    content: '<@&' + ping.id + '>', allowedMentions: { parse: [], roles: [ping.id] },
    embeds: [embed], components: [gameMenu(), new ActionRowBuilder().addComponents(button)],
    files: [{ attachment: readFileSync(new URL('./assets/' + file, import.meta.url)),
      name: file, description: games.map(g => g.name).join(', ') }],
    nonce: 'gdk-liker-launch-v1', enforceNonce: true,
  };
  // Claim the only send on the persistent volume before making a network request.
  if (!store.reserve(guild.id)) return;
  const message = await channel.send(payload);
  store.sent(guild.id, message.id);
  console.log('GDK game announcement posted:', message.url, 'Announcement Ping:', message.mentions.roles.has(ping.id),
    'options:', message.components[0]?.components[0]?.options?.length);
}
