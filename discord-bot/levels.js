import { EmbedBuilder, MessageFlags, PermissionFlagsBits } from 'discord.js';
import { chatChannel, isChatMessage } from './chat-activity.js';
import { renderRankProgress } from './rank-progress-image.js';
import { assertManageableRole, findServerRole, findTextChannel, isUnverified, ServerSetupError } from './server-setup.js';

export const MAX_LEVEL = 70;

const milestoneLevels = [1, 5, 10, 15, 20, 30, 40, 50, 60, MAX_LEVEL];
const levelBands = [
  { through: 5, increase: 35 },
  { through: 10, increase: 70 },
  { through: 20, increase: 95 },
  { through: 35, increase: 125 },
  { through: 50, increase: 240 },
  { through: MAX_LEVEL, increase: 360 },
];
const xpThresholds = [0, 100];
let levelCost = 100;
for (let level = 2; level <= MAX_LEVEL; level++) {
  levelCost += levelBands.find((band) => level <= band.through).increase;
  xpThresholds.push(xpThresholds[level - 1] + levelCost);
}

const number = new Intl.NumberFormat('en');
const pendingAwards = new Set();
const excludedChannels = new Set([
  'verify', 'bot-cmds', 'welcome-in', 'hello', 'announcements', 'sub-announcements',
  'rules', 'rules 📕', 'rules-📕', 'rules📕',
]);

export function levelProgress(totalXp) {
  const level = xpThresholds.findLastIndex((threshold) => totalXp >= threshold);
  const current = totalXp - xpThresholds[level];
  const required = level < MAX_LEVEL ? xpThresholds[level + 1] - xpThresholds[level] : 0;
  const percent = required > 0 ? Math.floor((current / required) * 100) : 100;
  return { level, current, required, percent };
}

function roleName(level) {
  return level === MAX_LEVEL ? `Level ${level} (MAX)` : `Level ${level}`;
}

export const levelRoleMilestones = milestoneLevels.map((level) => ({
  level,
  name: roleName(level),
  xp: xpThresholds[level],
}));

export function runLevel(interaction, store) {
  const selected = interaction.options.getUser('member');
  const user = selected ?? interaction.user;
  const member = selected ? interaction.options.getMember('member') : interaction.member;
  if (user.bot || !member) {
    return interaction.reply({ content: 'Chat levels are for server members.', flags: MessageFlags.Ephemeral });
  }

  const stats = store.rank(interaction.guildId, user.id);
  const { level, current, required, percent } = levelProgress(stats.xp);
  const maxed = level === MAX_LEVEL;
  const progressBar = {
    attachment: renderRankProgress(maxed ? 1 : current / required, percent),
    name: 'rank-progress.png',
  };
  const nextMilestone = milestoneLevels.find((milestone) => milestone > level);
  const progressText = maxed
    ? '**100%** · 🏆 Max level reached'
    : `**${percent}%** · ${number.format(current)} / ${number.format(required)} XP\n${number.format(required - current)} XP to Level ${level + 1}`;
  const footer = [];
  if (nextMilestone) footer.push(`Next role at ${roleName(nextMilestone)}`);
  if (store.historyStatus === 'syncing') footer.push('Importing message history');
  if (store.historyStatus === 'partial') footer.push('Some message history was unavailable');

  const embed = new EmbedBuilder()
    .setAuthor({ name: 'GDKingdom Chat Level' })
    .setTitle(member.displayName)
    .setThumbnail(member.displayAvatarURL({ size: 256 }))
    .setDescription(stats.position ? `🏆 **#${number.format(stats.position)}** in GDKingdom` : '**Unranked** · Earn chat XP to place on the leaderboard')
    .setColor(maxed ? 0xee1966 : 0x24b7b0)
    .addFields(
      { name: '🏅 Level', value: String(level), inline: true },
      { name: '💬 Messages sent', value: number.format(stats.messages), inline: true },
      { name: '⚡ Total XP', value: number.format(stats.xp), inline: true },
      { name: '📈 Level progress', value: progressText },
    )
    .setImage('attachment://rank-progress.png');
  if (footer.length) embed.setFooter({ text: footer.join(' · ') });
  return interaction.reply({ embeds: [embed], files: [progressBar], allowedMentions: { parse: [] } });
}

export function runLeaderboard(interaction, store) {
  const leaders = store.leaderboard(interaction.guildId);
  const description = leaders.map(({ userId, xp }, i) =>
    `**#${i + 1}** <@${userId}> · 🏅 Level ${levelProgress(xp).level} · ⚡ ${number.format(xp)} XP`).join('\n');
  const embed = new EmbedBuilder()
    .setTitle('🏆 GDKingdom Chat Leaderboard')
    .setColor(0x24b7b0)
    .setDescription(description || 'Chat in the server to earn your first XP.');
  return interaction.reply({ embeds: [embed], allowedMentions: { parse: [] } });
}

export async function recordChatMessage(message, store) {
  if (!isChatMessage(message)) return;
  const channel = chatChannel(message.channel);
  if (!channel || channel.name === 'verify') return;

  store.recordActivity(message.guildId, message.author.id, message.id);
  if (!message.member || message.member.pending || isUnverified(message.member) ||
      channel.id === message.guild.rulesChannelId || excludedChannels.has(channel.name)) return;

  const stats = store.recordMessage(message.guildId, message.author.id, message.id, message.createdTimestamp);
  if (!stats?.earnedXp) return;

  const { level } = levelProgress(stats.xp);
  const milestone = milestoneLevels.findLast((threshold) => threshold <= level);
  if (!milestone) return;

  const member = message.member;
  const key = `${message.guildId}:${member.id}`;
  if (pendingAwards.has(key)) return;
  pendingAwards.add(key);
  try {
    const reward = findServerRole(message.guild, roleName(milestone).toLowerCase());
    if (member.roles.cache.has(reward.id)) return;
    assertManageableRole(reward);
    if (reward.permissions.has(PermissionFlagsBits.Administrator)) {
      throw new ServerSetupError(`Remove Administrator from “${reward.name}” before awarding it for chat XP.`);
    }

    await member.roles.add(reward, 'GDKingdom chat XP milestone');
    if (levelProgress(stats.previousXp).level < milestone) {
      const botChannel = findTextChannel(message.guild.channels.cache, 'bot-cmds');
      await botChannel.send({
        content: `🏆 <@${member.id}> reached **${roleName(milestone)}** in GDKingdom!`,
        allowedMentions: { parse: [] },
      });
    }
  } finally {
    pendingAwards.delete(key);
  }
}
