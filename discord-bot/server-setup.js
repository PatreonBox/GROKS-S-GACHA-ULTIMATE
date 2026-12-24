import { ChannelType, MessageFlags, PermissionFlagsBits } from 'discord.js';

export class ServerSetupError extends Error {}

export function findTextChannel(channels, ...names) {
  for (const name of names) {
    const matches = channels.filter((channel) => channel?.name === name &&
      (channel.type === ChannelType.GuildText || channel.type === ChannelType.GuildAnnouncement));
    if (matches.size > 1) {
      throw new ServerSetupError(`Keep one text channel named #${name}.`);
    }
    if (matches.size === 1) return matches.first();
  }
  throw new ServerSetupError(`Create a text channel named ${names.map((name) => `#${name}`).join(' or ')}.`);
}

export function findServerRole(guild, name) {
  const matches = guild.roles.cache.filter((role) => role.name.toLowerCase() === name);
  if (matches.size !== 1) {
    throw new ServerSetupError(`Set up exactly one role named “${name}”.`);
  }
  return matches.first();
}

export function isUnverified(member) {
  return member.roles.cache.some((role) => role.name.toLowerCase() === 'unverified');
}

export function assertManageableRole(role) {
  if (role.managed) {
    throw new ServerSetupError(`Use an ordinary server role for “${role.name}”.`);
  }
  if (!role.editable) {
    throw new ServerSetupError(`In Server Settings → Roles, move GDK AI above “${role.name}” and give GDK AI Manage Roles.`);
  }
}

const pendingPanelPosts = new Map();

export function postOrUpdatePanel(channel, isPanel, payload, options) {
  const pending = pendingPanelPosts.get(channel.id);
  if (pending) return pending;

  const post = savePanel(channel, isPanel, payload, options).finally(() => pendingPanelPosts.delete(channel.id));
  pendingPanelPosts.set(channel.id, post);
  return post;
}

function matchesAuthoredValue(published, expected, attachments) {
  if (published === expected) return true;
  if (Array.isArray(expected)) {
    return Array.isArray(published) && published.length === expected.length &&
      expected.every((item, index) => matchesAuthoredValue(published[index], item, attachments));
  }
  if (typeof expected === 'string' && expected.startsWith('attachment://') && typeof published === 'string') {
    const name = expected.slice('attachment://'.length);
    return attachments.some((file) => file.name === name &&
      (file.url === published || file.proxyURL === published || published.split('?')[0].endsWith(`/${name}`)));
  }
  if (expected && typeof expected === 'object' && published && typeof published === 'object') {
    return Object.entries(expected).every(([key, item]) =>
      item === undefined || matchesAuthoredValue(published[key], item, attachments));
  }
  return false;
}

function panelIsCurrent(panel, payload) {
  const attachments = [...panel.attachments.values()];
  const files = payload.files ?? [];
  if (files.length !== attachments.length || !files.every((file) =>
    attachments.some((attachment) => attachment.name === file.name &&
      attachment.size === file.attachment.length && attachment.description === file.description))) return false;

  const embeds = (payload.embeds ?? []).map((embed) => embed.toJSON());
  const components = (payload.components ?? []).map((component) => component.toJSON());
  return matchesAuthoredValue(panel.embeds.map((embed) => embed.toJSON()), embeds, attachments) &&
    matchesAuthoredValue(panel.components.map((component) => component.toJSON()), components, attachments);
}

async function savePanel(channel, isPanel, payload, { keepAttachments = false, editOnly = false } = {}) {
  const guild = channel.guild;
  const botMember = guild.members.me ?? await guild.members.fetchMe();
  const permissions = channel.permissionsFor(botMember);
  if (!permissions?.has([PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory])) {
    throw new ServerSetupError(`Give GDK AI View Channel and Read Message History in #${channel.name}.`);
  }

  const isOwnPanel = (message) => message.author.id === message.client.user.id && isPanel(message);
  let panel;
  let before;
  for (;;) {
    const history = await channel.messages.fetch({ limit: 100, before, cache: false });
    panel = history.find(isOwnPanel);
    if (panel || history.size < 100) break;
    before = history.lastKey();
  }

  if (editOnly && !panel) throw new ServerSetupError('No existing panel to update in #' + channel.name);
  if (panel && panelIsCurrent(panel, payload)) return panel;
  if (!permissions.has(PermissionFlagsBits.SendMessages) ||
      (payload.embeds?.length && !permissions.has(PermissionFlagsBits.EmbedLinks))) {
    throw new ServerSetupError(`Give GDK AI Send Messages${payload.embeds?.length ? ' and Embed Links' : ''} in #${channel.name}.`);
  }
  if (payload.files?.length && !permissions.has(PermissionFlagsBits.AttachFiles)) {
    throw new ServerSetupError(`Give GDK AI Attach Files in #${channel.name} to post the banner.`);
  }
  if (panel) {
    const update = keepAttachments ? { ...payload } : { ...payload, attachments: [] };
    if (payload.flags === MessageFlags.IsComponentsV2 && panel.embeds.length) {
      update.embeds = [];
    }
    return panel.edit(update);
  }
  return channel.send({ ...payload, nonce: channel.id, enforceNonce: true });
}
