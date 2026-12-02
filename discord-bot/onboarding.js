import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ActionRowBuilder, AttachmentBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags, MessageType, RESTJSONErrorCodes } from 'discord.js';
import { ServerSetupError, assertManageableRole, findServerRole, findTextChannel, postOrUpdatePanel } from './server-setup.js';

const verificationFooter = 'GDKingdom · Server verification';
export const verificationButtonId = 'gdk:verify';
const welcomeBanner = 'gdk-welcome.png';
const welcomeBannerPath = fileURLToPath(new URL(`./assets/${welcomeBanner}`, import.meta.url));
const ordinals = new Intl.PluralRules('en', { type: 'ordinal' });
const ordinalSuffix = { one: 'st', two: 'nd', few: 'rd', other: 'th' };
const pendingRoleUpdates = new Map();

export async function syncVerificationPanel(guild) {
  const channel = findTextChannel(await guild.channels.fetch(), 'verify');
  const embed = new EmbedBuilder()
    .setTitle('Verify for GDKingdom')
    .setColor(0x24b7b0)
    .setDescription('Click **Verify me** to confirm your Discord account and enter the kingdom.')
    .setFooter({ text: verificationFooter });
  const button = new ButtonBuilder().setCustomId(verificationButtonId).setLabel('Verify me').setStyle(ButtonStyle.Success);

  return postOrUpdatePanel(
    channel,
    (message) => message.embeds.some((item) => item.footer?.text === verificationFooter),
    { embeds: [embed], components: [new ActionRowBuilder().addComponents(button)], allowedMentions: { parse: [] } },
  );
}

export async function removeVerificationChat(message) {
  if (message.author.bot || message.webhookId ||
      (message.type !== MessageType.Default && message.type !== MessageType.Reply)) return;

  const channel = findTextChannel(message.guild.channels.cache, 'verify');
  if (message.channelId !== channel.id) return;
  if (!message.deletable) {
    throw new ServerSetupError('Give GDK AI Manage Messages in #verify to remove regular chat.');
  }

  try {
    await message.delete();
  } catch (error) {
    if (error.code !== RESTJSONErrorCodes.UnknownMessage) throw error;
  }
}

function updateMemberRoles(guild, userId, update) {
  const key = `${guild.id}:${userId}`;
  const previous = pendingRoleUpdates.get(key) ?? Promise.resolve();
  const next = previous.catch(() => {}).then(async () => {
    const member = await guild.members.fetch({ user: userId, force: true });
    return update(member);
  }).finally(() => {
    if (pendingRoleUpdates.get(key) === next) pendingRoleUpdates.delete(key);
  });
  pendingRoleUpdates.set(key, next);
  return next;
}

export function markNewMemberUnverified(member) {
  return updateMemberRoles(member.guild, member.id, async (currentMember) => {
    if (currentMember.pending) return;
    const verified = findServerRole(member.guild, 'verified');
    const unverified = findServerRole(member.guild, 'unverified');
    if (currentMember.roles.cache.has(verified.id) || currentMember.roles.cache.has(unverified.id)) return;

    assertManageableRole(unverified);
    await currentMember.roles.add(unverified, 'GDKingdom onboarding');
  });
}

export async function runVerification(interaction) {
  const guild = interaction.guild;
  const channel = findTextChannel(guild.channels.cache, 'verify');
  if (channel.id !== interaction.channelId) {
    return interaction.reply({
      content: `Click **Verify me** in <#${channel.id}>.`,
      flags: MessageFlags.Ephemeral,
    });
  }

  if (interaction.user.bot) {
    return interaction.reply({
      content: 'Verification is for human members.',
      flags: MessageFlags.Ephemeral,
    });
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const result = await updateMemberRoles(guild, interaction.user.id, async (member) => {
    if (member.pending) return 'Accept the server rules, then click **Verify me** again.';
    const verified = findServerRole(guild, 'verified');
    const unverified = findServerRole(guild, 'unverified');
    const needsVerified = !member.roles.cache.has(verified.id);
    const hasUnverified = member.roles.cache.has(unverified.id);

    if (!hasUnverified) {
      return needsVerified
        ? 'This button is for members with the unverified role.'
        : 'You’re already verified. Enjoy GDKingdom!';
    }
    if (needsVerified) assertManageableRole(verified);
    assertManageableRole(unverified);

    // Add access first so a failed role grant preserves access to #verify.
    if (needsVerified) await member.roles.add(verified, 'GDKingdom self-verification');
    await member.roles.remove(unverified, 'GDKingdom self-verification');
    return '✅ You’re verified. Welcome to GDKingdom!';
  });

  return interaction.editReply(result);
}

async function countHumanMembers(guild) {
  let count = 0;
  let after;
  for (;;) {
    const page = await guild.members.list({ limit: 1000, after, cache: false });
    count += page.filter((member) => !member.user.bot).size;
    if (page.size < 1000) return count;
    after = page.lastKey();
  }
}

export async function sendWelcome(member) {
  const channel = findTextChannel(member.guild.channels.cache, 'welcome-in', 'hello');
  const count = await countHumanMembers(member.guild);
  const ordinal = `${count.toLocaleString('en')}${ordinalSuffix[ordinals.select(count)]}`;
  const mention = `<@${member.id}>`;
  const embed = new EmbedBuilder()
    .setAuthor({ name: 'GDKingdom' })
    .setTitle('A new member joins the kingdom')
    .setColor(0x24b7b0)
    .setDescription(`Welcome ${mention}! Hope you have fun in GDKingdom!\nA long grind awaits..\n\n**(You are the #${ordinal} Member!)**`)
    .setThumbnail(member.displayAvatarURL({ size: 256 }))
    .setImage(`attachment://${welcomeBanner}`)
    .setTimestamp();

  const banner = new AttachmentBuilder(welcomeBannerPath, {
    name: welcomeBanner,
    description: 'The GD Kingdom tower and village at night.',
  });
  const nonce = createHash('sha256').update(`${member.guild.id}:${member.id}:${member.joinedTimestamp}`).digest('hex').slice(0, 24);
  return channel.send({
    content: mention,
    embeds: [embed],
    files: [banner],
    allowedMentions: { users: [member.id], parse: [] },
    nonce,
    enforceNonce: true,
  });
}
