import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  ContainerBuilder,
  MessageFlags,
  SeparatorBuilder,
  TextDisplayBuilder,
} from 'discord.js';
import { levelRoleMilestones } from './levels.js';
import { findTextChannel, postOrUpdatePanel } from './server-setup.js';

const guideTitle = '## 🏰 GDKingdom Role Requirements';
const channelNames = ['roles-requirements', 'role-requirements'];
export const roleGuidePagePrefix = 'gdk:role-guide:';
const sections = ['Staff Roles', 'Community Roles', 'Level Roles', 'Other Roles'];
const requirements = new Map([
  ['groks', ['Staff Roles', 'Reserved for Groks.']],
  ['head-admin', ['Staff Roles', 'Appointed by the server owner to lead the admin team.']],
  ['administrator', ['Staff Roles', 'Assigned by the server owner.']],
  ['moderator', ['Staff Roles', 'Appointed by the server team.']],
  ['gdk booster', ['Community Roles', 'Boost the GDKingdom Discord server.']],
  ['early supporter', ['Community Roles', 'Reserved for the first 10 members to join the server. `(Unavailable)`']],
  ['youtuber', ['Community Roles', 'Have **5,000+ subscribers** and **500,000+ total channel views** on YouTube.']],
  ['artist', ['Community Roles', 'Staff randomly select from **verified** members whose artwork they’ve reviewed and approved for quality.']],
  ['no-life', ['Community Roles', '**Unavailable for now.**']],
  ['announcement ping', ['Other Roles', 'Open **Channels & Roles** and opt in to major GDKingdom announcements.']],
  ['sub-announcement ping', ['Other Roles', 'Open **Channels & Roles** and opt in to smaller updates and patch notes.']],
]);
const milestones = new Map(levelRoleMilestones.map((milestone) => [milestone.name.toLowerCase(), milestone]));

function describeRole(role) {
  const name = role.name.trim().toLowerCase().replace(/[\s\p{Extended_Pictographic}\ufe0e\ufe0f\u200d]+$/gu, '');
  const milestone = milestones.get(name);
  if (milestone) {
    return ['Level Roles', `Reach level ${milestone.level} in the server.`];
  }
  return requirements.get(name);
}

function guidePages(guild) {
  const groups = new Map(sections.map((section) => [section, []]));
  const roles = [...guild.roles.cache.values()].sort((a, b) => b.comparePositionTo(a));
  for (const role of roles) {
    const requirement = describeRole(role);
    if (!requirement) continue;
    const [section, description] = requirement;
    groups.get(section).push(`- <@&${role.id}> — ${description}`);
  }

  const pages = [];
  let body = '';
  for (const [section, entries] of groups) {
    let heading = `### ${section}\n`;
    for (const entry of entries) {
      // Leave room for the title, rank hint, and page counter under Discord's 4,000-character total.
      if (body.length + heading.length + entry.length + 2 > 3600) {
        pages.push(body);
        body = '';
        heading = `### ${section} (continued)\n`;
      }
      body += `${heading}${entry}\n`;
      heading = '';
    }
    if (entries.length) body += '\n';
  }
  pages.push(body.trimEnd() || 'Server roles are loading.');
  return pages;
}

function guidePayload(guild, requestedPage = 0) {
  const pages = guidePages(guild);
  const page = Math.min(requestedPage, pages.length - 1);
  const card = new ContainerBuilder()
    .setAccentColor(0x24b7b0)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(guideTitle),
      new TextDisplayBuilder().setContent('In #bot-cmds, use `/gdk roles` to pick your game Liker badges or `/gdk level` to check your chat level.'),
    )
    .addSeparatorComponents(new SeparatorBuilder().setDivider(true))
    .addTextDisplayComponents(new TextDisplayBuilder().setContent(pages[page]));

  if (pages.length > 1) {
    card.addTextDisplayComponents(new TextDisplayBuilder().setContent(`-# Page ${page + 1} of ${pages.length}`));
    card.addActionRowComponents(new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId(`${roleGuidePagePrefix}${Math.max(0, page - 1)}`)
        .setLabel('Previous')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(page === 0),
      new ButtonBuilder()
        .setCustomId(`${roleGuidePagePrefix}${Math.min(page + 1, pages.length - 1)}`)
        .setLabel('Next')
        .setStyle(ButtonStyle.Secondary)
        .setDisabled(page === pages.length - 1),
    ));
  }
  return {
    components: [card],
    flags: MessageFlags.IsComponentsV2,
    allowedMentions: { parse: [] },
  };
}

function isRoleGuide(message) {
  return message.components.some((container) => container.type === ComponentType.Container &&
    container.components.some((component) =>
      component.type === ComponentType.TextDisplay && component.content === guideTitle));
}

export function syncRoleRequirements(guild) {
  const channel = findTextChannel(guild.channels.cache, ...channelNames);
  return postOrUpdatePanel(channel, isRoleGuide, guidePayload(guild));
}

export async function showRoleGuidePage(interaction) {
  if (interaction.message.author.id !== interaction.client.user.id || !isRoleGuide(interaction.message)) return;
  const page = Number(interaction.customId.slice(roleGuidePagePrefix.length));
  if (!Number.isSafeInteger(page) || page < 0) return;
  const { components, allowedMentions, flags } = guidePayload(interaction.guild, page);
  if (interaction.message.flags.has(MessageFlags.Ephemeral)) {
    return interaction.update({ components, allowedMentions });
  }
  return interaction.reply({ components, allowedMentions, flags: flags | MessageFlags.Ephemeral });
}
