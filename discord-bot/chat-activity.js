import { ChannelType, MessageType, PermissionFlagsBits } from 'discord.js';

const historyPermissions = [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory];

export function isChatMessage(message) {
  return !message.author.bot && !message.webhookId &&
    (message.type === MessageType.Default || message.type === MessageType.Reply);
}

export function chatChannel(channel) {
  return channel.isThread() ? channel.parent : channel;
}

async function scanMessages(channel, store) {
  const checkpoint = store.historyCheckpoint(channel.id);
  let newest;
  let before;
  for (;;) {
    const page = await channel.messages.fetch({ limit: 100, before, cache: false });
    if (!page.size) break;
    newest ??= page.firstKey();
    const newer = checkpoint ? page.filter((message) => BigInt(message.id) > BigInt(checkpoint)) : page;
    store.recordActivityPage(channel.guild.id, [...newer.filter(isChatMessage).values()]);
    if (page.size < 100 || newer.size < page.size) break;
    before = page.lastKey();
  }
  if (newest && (!checkpoint || BigInt(newest) > BigInt(checkpoint))) store.saveHistoryCheckpoint(channel.id, newest);
}

export async function syncChatHistory(guild, store) {
  const bot = guild.members.me ?? await guild.members.fetchMe();
  const channels = (await guild.channels.fetch()).filter((channel) =>
    channel && !channel.isThread() && channel.name !== 'verify' && channel.permissionsFor(bot)?.has(historyPermissions));
  const unreadable = [];
  const threadTypes = new Set([ChannelType.PublicThread, ChannelType.AnnouncementThread]);
  const threads = new Map();
  try {
    const active = await guild.channels.fetchActiveThreads(false);
    for (const thread of active.threads.values()) {
      if (threadTypes.has(thread.type) && channels.has(thread.parentId)) threads.set(thread.id, thread);
    }
  } catch {
    unreadable.push('active threads');
  }

  for (const channel of channels.values()) {
    if (channel.messages) {
      try {
        await scanMessages(channel, store);
      } catch {
        unreadable.push(channel.id);
      }
    }
    if (!channel.threads) continue;
    try {
      let before;
      for (;;) {
        const archived = await channel.threads.fetchArchived({ type: 'public', limit: 100, before }, false);
        for (const thread of archived.threads.values()) threads.set(thread.id, thread);
        if (!archived.hasMore) break;
        const lastArchiveTime = archived.threads.last()?.archivedAt;
        if (!lastArchiveTime || lastArchiveTime.getTime() === before?.getTime()) {
          unreadable.push(channel.id);
          break;
        }
        before = lastArchiveTime;
      }
    } catch {
      unreadable.push(channel.id);
    }
  }

  for (const thread of threads.values()) {
    try {
      await scanMessages(thread, store);
    } catch {
      unreadable.push(thread.id);
    }
  }
  store.historyStatus = unreadable.length ? 'partial' : 'ready';
  return unreadable.length;
}
