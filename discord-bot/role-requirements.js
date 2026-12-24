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
import { games } from './liker-roles.js';
import { OG_LIMIT } from './og.js';
import { levelRoleMilestones } from './levels.js';
import { findTextChannel, postOrUpdatePanel } from './server-setup.js';

const guideTitle = '## 🏰 GDKingdom Role Requirements';
const channelNames = ['roles-requirements', 'role-requirements'];
export const roleGuidePagePrefix = 'gdk:role-guide:';
const sections = ['Community Roles', 'Game badges', 'Level Roles', 'Staff Roles', 'Other Roles'];
const requirements = new Map([
  ['verified', ['Community Roles', 'Use the verification button in **#verify** to unlock the server.']],
  ['unverified', ['Community Roles', 'Assigned on arrival. Verify in **#verify** to remove it.']],
  ...games.map(game => [game.name.toLowerCase(), ['Game badges', game.description]]),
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

function describeRole(role, closed) {
  const name = role.name.trim().toLowerCase().replace(/[\s\p{Extended_Pictographic}\ufe0e\ufe0f\u200d]+$/gu, '');
  if (name === 'og') return ['Community Roles', 'Automatic for the first **200 members**. Bots do not count. ' +
    (closed ? '**Closed. All places claimed.**' : 'Each person counts once, even if they leave and rejoin.')];
  const milestone = milestones.get(name);
  if (milestone) {
    return ['Level Roles', `Reach chat level **${milestone.level}** · ${milestone.xp.toLocaleString('en-US')} XP.`];
  }
  return requirements.get(name);
}

export function guidePages(guild, store) {
  const closed = store?.roster(guild.id).size >= OG_LIMIT;
  const groups = new Map(sections.map((section) => [section, []]));
  const roles = [...guild.roles.cache.values()].sort((a, b) => b.comparePositionTo(a));
  for (const role of roles) {
    if (role.managed || role.id === guild.id) continue;
    const requirement = describeRole(role, closed);
    if (!requirement) continue;
    const [section, description] = requirement;
    groups.get(section).push(`- <@&${role.id}> — ${description}`);
  }

  const pages = [];
  let body = '';
  for (const [section, entries] of groups) {
    let heading = `### ${section}\n`;
    if (section === 'Game badges') heading += 'After verification, use `/gdk roles` in **#bot-cmds**. Choose one game. Changing your pick replaces the previous badge.\n';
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

function guidePayload(guild, store, requestedPage = 0) {
  const pages = guidePages(guild, store);
  const page = Math.min(requestedPage, pages.length - 1);
  const card = new ContainerBuilder()
    .setAccentColor(0x24b7b0)
    .addTextDisplayComponents(
      new TextDisplayBuilder().setContent(guideTitle),
      new TextDisplayBuilder().setContent('Use `/gdk level` in **#bot-cmds** to check your chat XP. Use `/gdk roles` to choose a badge.'),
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

export function syncRoleRequirements(guild, store) {
  const channel = findTextChannel(guild.channels.cache, ...channelNames);
  return postOrUpdatePanel(channel, isRoleGuide, guidePayload(guild, store), { editOnly: true });
}

export async function showRoleGuidePage(interaction, store) {
  if (interaction.message.author.id !== interaction.client.user.id || !isRoleGuide(interaction.message)) return;
  const page = Number(interaction.customId.slice(roleGuidePagePrefix.length));
  if (!Number.isSafeInteger(page) || page < 0) return;
  const { components, allowedMentions, flags } = guidePayload(interaction.guild, store, page);
  if (interaction.message.flags.has(MessageFlags.Ephemeral)) {
    return interaction.update({ components, allowedMentions });
  }
  return interaction.reply({ components, allowedMentions, flags: flags | MessageFlags.Ephemeral });
}
