import { ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, MessageFlags, escapeMarkdown } from 'discord.js';
import { gameEmoji } from './game-emojis.js';

const number = new Intl.NumberFormat('en');
const label = (text) => escapeMarkdown(String(text ?? '').slice(0, 100));
const finishes = { standard: 'Standard', holo: 'Holographic', antimatter: 'Antimatter' };
const noMentions = { parse: [] };
const serviceUnavailable = 'GD Kingdom profiles are temporarily unavailable.';

function memberEmbed(user) {
  return new EmbedBuilder()
    .setAuthor({ name: user.globalName || user.username, iconURL: user.displayAvatarURL({ size: 128 }) })
    .setColor(0x24b7b0);
}

function kingdomEmbed(interaction, user, kingdom) {
  return memberEmbed(user)
    .setTitle('🏰 Kingdom Showcase')
    .addFields(
      { name: 'Stars', value: `${gameEmoji(interaction, 'star')} ${number.format(kingdom.stars)}`, inline: true },
      { name: 'Tower Level', value: `${gameEmoji(interaction, 'mana')} ${number.format(kingdom.towerLevel)}`, inline: true },
      { name: '🗺️ Land Level', value: number.format(kingdom.landLevel), inline: true },
    );
}

function profileEmbeds(interaction, user, { stats, bestCard }, origin) {
  const profile = memberEmbed(user)
    .setTitle('🧭 GD Kingdom Profile')
    .addFields(
      { name: 'Game Level', value: `${gameEmoji(interaction, 'star')} ${number.format(stats.level)}`, inline: true },
      { name: 'Card Index', value: `${gameEmoji(interaction, 'gem')} ${number.format(stats.unique)} / ${number.format(stats.collectible)}`, inline: true },
      { name: '🃏 Cards Owned', value: number.format(stats.copies), inline: true },
      { name: 'Campaign Clears', value: `${gameEmoji(interaction, 'coin')} ${number.format(stats.campaignClears)} / ${number.format(stats.campaignTotal)}`, inline: true },
    );
  if (!bestCard) return [profile];

  const difficulty = `${label(bestCard.difficulty)}${bestCard.rank > 0 ? ` · #${number.format(bestCard.rank)}` : ''}`;
  const finish = finishes[bestCard.finish] ?? label(bestCard.finish);
  const card = new EmbedBuilder()
    .setTitle(`🃏 Best Card · ${label(bestCard.title)}`.slice(0, 256))
    .setColor(0xb78be6)
    .setDescription([
      [difficulty, finish, `Card Level ${bestCard.level}`].filter(Boolean).join(' · '),
      bestCard.creator ? `By ${label(bestCard.creator)}` : '',
    ].filter(Boolean).join('\n'))
    .addFields(
      { name: '❤️ HP', value: number.format(bestCard.maxHp), inline: true },
      { name: '⚔️ Attack', value: number.format(bestCard.attack), inline: true },
      { name: '⚡ Power', value: number.format(bestCard.power), inline: true },
    );
  if (bestCard.basic) card.addFields({ name: '🗡️ Basic Attack', value: label(bestCard.basic), inline: true });
  if (bestCard.signature) card.addFields({ name: '✨ Signature Move', value: label(bestCard.signature), inline: true });
  if (typeof bestCard.art === 'string' && bestCard.art.startsWith('/')) {
    const art = new URL(bestCard.art, origin);
    if (art.origin === origin) card.setImage(art.href);
  }
  return [profile, card];
}

async function reportPrivateLookup(interaction, content) {
  // Resolve the public defer before sending a separate, private follow-up.
  await interaction.editReply({ content: 'Lookup complete.', allowedMentions: noMentions });
  try {
    return await interaction.followUp({ content, flags: MessageFlags.Ephemeral, allowedMentions: noMentions });
  } finally {
    await interaction.deleteReply();
  }
}

export async function runGameProfile(interaction, gameUrl, view) {
  const selected = interaction.options.getUser('member');
  const user = selected ?? interaction.user;
  if (user.bot || (selected && user.id !== interaction.user.id && !interaction.options.getMember('member'))) {
    return interaction.reply({ content: 'Choose a person in this server.', flags: MessageFlags.Ephemeral });
  }

  const apiKey = process.env.GDK_PROFILE_API_KEY?.trim() ?? '';
  if (!/^[a-f0-9]{64}$/.test(apiKey)) {
    return interaction.reply({ content: 'The GD Kingdom profile connection needs to be set up.', flags: MessageFlags.Ephemeral });
  }

  await interaction.deferReply();
  const url = new URL('/api/discord/profile', gameUrl);
  url.searchParams.set('member', user.id);
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${apiKey}`, Accept: 'application/json' },
      signal: AbortSignal.timeout(8000),
      redirect: 'error',
      cache: 'no-store',
    });
    if (response.status === 404 && response.headers.get('content-type')?.includes('application/json')) {
      const result = await response.json();
      const unavailable = result.error === 'This player profile is unavailable.';
      const content = unavailable ? 'This GD Kingdom profile is private or unavailable.' : serviceUnavailable;
      return reportPrivateLookup(interaction, content);
    }
    if (!response.ok) {
      await response.body?.cancel();
      console.error('GD Kingdom profile request failed with HTTP', response.status);
      return reportPrivateLookup(interaction, serviceUnavailable);
    }

    const data = await response.json();
    if (view === 'kingdom' && !data.kingdom) {
      return reportPrivateLookup(interaction, 'This Kingdom showcase is private or unavailable.');
    }
    const embeds = view === 'kingdom'
      ? [kingdomEmbed(interaction, user, data.kingdom)]
      : profileEmbeds(interaction, user, data, url.origin);
    const visit = new ButtonBuilder().setLabel('Open GD Kingdom').setEmoji('🎮').setStyle(ButtonStyle.Link).setURL(gameUrl);
    return interaction.editReply({ embeds, components: [new ActionRowBuilder().addComponents(visit)], allowedMentions: noMentions });
  } catch (error) {
    console.error('GD Kingdom profile lookup failed.', error.name);
    return reportPrivateLookup(interaction, serviceUnavailable);
  }
}
