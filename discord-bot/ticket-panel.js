import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, EmbedBuilder,
  OverwriteType, PermissionFlagsBits as P,
} from 'discord.js';
import { postOrUpdatePanel, ServerSetupError } from './server-setup.js';
import { ticketLifetime } from './ticket-store.js';

export const openTicketId = 'gdk:ticket:open';
export const confirmCloseId = 'gdk:ticket:confirm:';
export const cancelCloseId = 'gdk:ticket:cancel:';
const staffNames = new Set(['moderator', 'administrator', 'head-admin', 'head admin']);
const conversation = [P.ViewChannel, P.ReadMessageHistory, P.SendMessages];
const panelFooter = 'GDKingdom · Member support';
const ticketFooter = 'GDKingdom · Private support ticket';

function isStaffRole(role) {
  return role.id !== role.guild.id && !role.managed &&
    (staffNames.has(role.name.trim().toLowerCase()) || role.permissions.has(P.ModerateMembers));
}

export function isTicketStaff(member) {
  return member.id === member.guild.ownerId || member.permissions.has(P.Administrator) ||
    member.roles.cache.some(isStaffRole);
}

export function ticketOverwrites(guild, ownerId) {
  const threadPermissions = [P.CreatePublicThreads, P.CreatePrivateThreads].filter((permission) =>
    guild.members.me.permissions.has(permission));
  const overwrites = [
    { id: guild.id, type: OverwriteType.Role, deny: [P.ViewChannel, ...threadPermissions] },
    { id: guild.members.me.id, type: OverwriteType.Member, allow: [...conversation, P.EmbedLinks] },
  ];
  for (const role of guild.roles.cache.values()) {
    if (isStaffRole(role)) overwrites.push({ id: role.id, type: OverwriteType.Role, allow: conversation });
  }
  if (ownerId) overwrites.push({ id: ownerId, type: OverwriteType.Member, allow: conversation });
  return overwrites;
}

function uniqueChannel(channels, predicate, label) {
  const matches = channels.filter(predicate);
  if (matches.size > 1) throw new ServerSetupError(`Found more than one ${label}. Give the support channel a unique name.`);
  return matches.first();
}

export async function setupTicketPanel(guild, store) {
  const previous = store.panel.get(guild.id);
  const channels = await guild.channels.fetch();
  await guild.roles.fetch();
  if (!guild.members.me?.permissions.has([P.ManageChannels, ...conversation, P.EmbedLinks])) {
    throw new ServerSetupError('GDK AI needs Manage Channels, View Channel, Read Message History, Send Messages, and Embed Links to create private tickets.');
  }
  const support = channels.find((c) => c?.type === ChannelType.GuildCategory && /^support(?:\s|\p{Extended_Pictographic}|$)/iu.test(c.name));
  let entrance = channels.get(previous?.channel_id);
  if (entrance?.type !== ChannelType.GuildText) {
    const isEntrance = (c) => c?.type === ChannelType.GuildText && c.name === 'tickets';
    entrance = (support && uniqueChannel(channels, (c) => isEntrance(c) && c.parentId === support.id, '#tickets under Support')) ||
      uniqueChannel(channels, isEntrance, '#tickets channel');
  }
  let category = channels.get(previous?.category_id);
  if (category?.type !== ChannelType.GuildCategory) {
    category = uniqueChannel(channels, (c) => c?.type === ChannelType.GuildCategory &&
      c.name.trim().toLowerCase() === 'tickets', 'Tickets category');
  }
  category ??= await guild.channels.create({
    name: 'Tickets', type: ChannelType.GuildCategory,
    permissionOverwrites: ticketOverwrites(guild), reason: 'GDK private support tickets',
  });
  if (!category.permissionsFor(guild.members.me)?.has(P.ManageChannels)) {
    throw new ServerSetupError('Give GDK AI Manage Channels in the Tickets category so it can open and close support rooms.');
  }
  entrance ??= await guild.channels.create({
    name: 'tickets', type: ChannelType.GuildText, parent: support?.id,
    topic: 'Open a private ticket with the GDKingdom staff.', reason: 'GDK member support entrance',
  });
  const button = new ButtonBuilder().setCustomId(openTicketId).setLabel('Open ticket').setEmoji('🎟️').setStyle(ButtonStyle.Primary);
  const embed = new EmbedBuilder().setColor(0x24b7b0).setTitle('🎟️ GDKingdom Support')
    .setDescription('Need help with the game or the server? Open a private channel with the moderation team.')
    .addFields({ name: 'Before you open a ticket', value: 'You can have **one open ticket** at a time. Tickets close after **24 hours without a reply** from you or staff.' })
    .setFooter({ text: panelFooter });
  const panel = await postOrUpdatePanel(entrance, (m) => m.embeds.some((e) => e.footer?.text === panelFooter), {
    embeds: [embed], components: [new ActionRowBuilder().addComponents(button)], allowedMentions: { parse: [] },
  });
  store.savePanel.run(guild.id, category.id, entrance.id, panel.id);
  return panel;
}

export function roomName(id) { return `ticket-${String(id).padStart(4, '0')}`; }
export function roomTopic(ticket) { return `GDK support ticket #${ticket.id} · Member ${ticket.owner_id}`; }

export function roomPayload(ticket) {
  const ends = Math.floor((ticket.last_activity + ticketLifetime) / 1000);
  const embed = new EmbedBuilder().setColor(0x24b7b0).setTitle(`🎟️ Support ticket #${String(ticket.id).padStart(4, '0')}`)
    .setDescription(`<@${ticket.owner_id}>, tell the team what happened and what you need help with. You can reply here to keep the ticket open.`)
    .addFields({ name: '⏳ Closes for inactivity', value: `<t:${ends}:R> · <t:${ends}:f>\nEach message from you or staff restarts the 24-hour timer.` })
    .setFooter({ text: ticketFooter });
  return { embeds: [embed], allowedMentions: { parse: [] } };
}

export async function updateRoomPanel(channel, ticket) {
  const payload = roomPayload(ticket);
  if (ticket.message_id) {
    try {
      return await channel.messages.edit(ticket.message_id, payload);
    } catch (error) {
      if (error.code !== 10008) throw error; // Discord's Unknown Message.
    }
  }
  const panel = await postOrUpdatePanel(channel, (m) => m.embeds.some((e) => e.footer?.text === ticketFooter), payload);
  if (!panel.pinned && panel.pinnable) {
    await panel.pin('Keep the support timer easy to find').catch((error) => console.warn('Could not pin ticket timer.', error.code ?? error.name));
  }
  return panel;
}
