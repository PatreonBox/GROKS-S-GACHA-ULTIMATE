import { readFile } from 'node:fs/promises';
import {
  AttachmentBuilder,
  ComponentType,
  ContainerBuilder,
  MediaGalleryBuilder,
  MediaGalleryItemBuilder,
  MessageFlags,
  SeparatorBuilder,
  TextDisplayBuilder,
} from 'discord.js';
import { findTextChannel, postOrUpdatePanel } from './server-setup.js';

const rulesFooter = 'GDKingdom · Server Rules';
const rulesTitle = '## Rules of the Kingdom';
const bannerName = 'gdk-rules.png';
const bannerPath = new URL(`./assets/${bannerName}`, import.meta.url);

const rules = [
  ['🔞 No NSFW', 'Keep messages, media, and links safe for work.'],
  ['🛡️ No racial slurs', 'Keep racial slurs out of chat, voice, profiles, and shared media.'],
  ['💬 No spamming', 'Avoid flooding chat with repeated messages, pings, or reactions.'],
  ['📜 Follow Discord’s Terms of Service', 'Follow the [Discord Terms of Service](https://discord.com/terms) while you’re in the kingdom.'],
  ['📢 No advertising', 'Keep promotions and server invites out of GDKingdom, including unsolicited DMs to members.'],
  ['🚩 No false reports', 'Report real issues to staff. Give accurate details and share evidence when you have it.'],
];

export async function syncRulesPanel(guild) {
  const channels = await guild.channels.fetch();
  const channel = channels.get(guild.rulesChannelId) ??
    findTextChannel(channels, 'rules', 'rules 📕', 'rules-📕', 'rules📕');
  const rulesCard = new ContainerBuilder()
    .setAccentColor(0x24b7b0)
    .addMediaGalleryComponents(
      new MediaGalleryBuilder().addItems(new MediaGalleryItemBuilder()
        .setURL(`attachment://${bannerName}`)
        .setDescription('GDKingdom Rules above the kingdom’s tower and forest.')),
    )
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(rulesTitle))
    .addSeparatorComponents(new SeparatorBuilder().setDivider(true))
    .addTextDisplayComponents(rules.map(([title, description]) =>
      new TextDisplayBuilder().setContent(`**${title}**\n${description}`)));

  const banner = new AttachmentBuilder(await readFile(bannerPath), {
    name: bannerName,
    description: 'The GDKingdom rules banner.',
  });

  return postOrUpdatePanel(
    channel,
    (message) => message.embeds.some((item) => item.footer?.text === rulesFooter) ||
      message.components.some((container) => container.type === ComponentType.Container &&
        container.components.some((component) =>
          component.type === ComponentType.TextDisplay && component.content === rulesTitle)),
    { components: [rulesCard], flags: MessageFlags.IsComponentsV2, files: [banner], allowedMentions: { parse: [] } },
  );
}
