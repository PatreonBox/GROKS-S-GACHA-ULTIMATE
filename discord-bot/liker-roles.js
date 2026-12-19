import { readFileSync } from 'node:fs';
import { ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags, StringSelectMenuBuilder } from 'discord.js';
import { ServerSetupError, isUnverified } from './server-setup.js';

export const games = [
  ["minesweeper","Minesweeper Liker","Flag the mines"],
  ["chess","Chess Liker","Ghess! · Geometry Chess"],
  ["wordle","Wordle Liker","Geometry Wordle"],
  ["pixel-art","Pixel Art Liker","Nonogram"],
  ["gdkrillion","GDKrillion Liker","GD trivia climb"],
  ["orb-roulette","Orb Roulette Liker","Last cube standing"],
  ["harder-easier","Harder or Easier Liker","Guess the secret level"],
  ["arcade","Arcade Liker","Geometry Dash courses"],
  ["army","Army Liker","Army Mode"],
  ["pvp","PvP Liker","PvP Arena"],
  ["kingdom","Kingdom Liker","Build your kingdom"],
  ["rhythm","Rhythm Liker","Kingdom Plaza"],
].map(([id, name, description]) => ({ id, name, description }));
export const pickerId = 'gdk:likers:v2';
export const showPickerId = 'gdk:likers:show';
export const oldPickerId = 'gdk:likers:v1';
const reason = 'GDK game favorites';
const choices = new Map();
const busy = new Set();

export function roleStore(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS gdk_game_roles (
    guild TEXT NOT NULL, game TEXT NOT NULL, role TEXT NOT NULL UNIQUE, PRIMARY KEY (guild,game))`);
  const read = db.prepare('SELECT role FROM gdk_game_roles WHERE guild=? AND game=?');
  const save = db.prepare('INSERT INTO gdk_game_roles VALUES (?,?,?) ON CONFLICT(guild,game) DO UPDATE SET role=excluded.role');
  db.exec(`CREATE TABLE IF NOT EXISTS gdk_liker_announcement (
    guild TEXT PRIMARY KEY, message TEXT)`);
  const receipt = db.prepare('SELECT message FROM gdk_liker_announcement WHERE guild=?');
  const reserve = db.prepare('INSERT OR IGNORE INTO gdk_liker_announcement (guild) VALUES (?)');
  const sent = db.prepare('UPDATE gdk_liker_announcement SET message=? WHERE guild=?');
  return {
    get: (guild,game) => read.get(guild,game)?.role,
    set: (guild,game,role) => save.run(guild,game,role),
    announcement: guild => receipt.get(guild),
    reserve: guild => reserve.run(guild).changes === 1,
    sent: (guild,message) => sent.run(message,guild),
  };
}

// Do not adopt pre-existing roles by name, or let a repurposed role grant any access.
function usable(guild, role, game) {
  return role && role.name === game.name && role.editable && !role.managed &&
    role.permissions.bitfield === 0n && !guild.channels.cache.some(c => c.permissionOverwrites?.cache.has(role.id));
}

export async function syncLikers(guild, store) {
  const directory = await guild.roles.fetch();
  const icons = guild.features.includes('ROLE_ICONS');
  let created = 0, withIcon = 0;
  choices.clear();
  for (const game of games) {
    try {
      let role = directory.get(store.get(guild.id, game.id));
      const icon = icons ? readFileSync(new URL('./assets/likers/' + game.id + '.png', import.meta.url)) : undefined;
      if (!role) {
        if (directory.some(r => r.name.trim().toLowerCase() === game.name.toLowerCase())) {
          console.warn('Skipping existing unrelated role:', game.name);
          continue;
        }
        role = await guild.roles.create({ name: game.name, permissions: [], hoist: false, mentionable: false, icon, reason });
        store.set(guild.id, game.id, role.id);
        created++;
      }
      if (!usable(guild, role, game)) {
        console.warn('Game role has permissions, overrides, changed name or hierarchy:', game.id);
        continue;
      }
      if (icons && !role.icon && !role.unicodeEmoji) role = await role.setIcon(icon, reason);
      choices.set(game.id, role.id);
      if (role.icon) withIcon++;
    } catch (error) {
      console.warn('Game role unavailable:', game.id, error.code ?? error.name);
      if (error.code === 50013 || error.code === 30005) break;
    }
  }
  console.log('GDK game roles ready: ' + choices.size + '/' + games.length + ', created: ' + created + ', with icons: ' + withIcon);
}

export function requireGameRoles(guild) {
  if (!games.every(g => usable(guild, guild.roles.cache.get(choices.get(g.id)), g))) {
    throw new ServerSetupError('Some game roles are unavailable. Try /gdk roles again shortly.');
  }
}

export function gameMenu(current = []) {
  const menu = new StringSelectMenuBuilder().setCustomId(pickerId)
    .setPlaceholder('Select one game').setMinValues(1).setMaxValues(1)
    .addOptions(games.map(g => ({
      label: g.name, value: g.id, description: g.description,
      default: current.length === 1 && current[0].id === g.id,
    })));
  return new ActionRowBuilder().addComponents(menu);
}

function heldGames(member) {
  return games.filter(g => member.roles.cache.has(choices.get(g.id)));
}

async function switchGame(guild, member, current, target) {
  // Use Discord's individual role endpoints so staff or other bots can change unrelated roles safely.
  const add = !current.includes(target);
  const id = choices.get(target.id);
  if (add) await member.roles.add(id, reason);
  try {
    for (const game of current) {
      if (game === target) continue;
      requireGameRoles(guild);
      await member.roles.remove(choices.get(game.id), reason);
    }
  } catch (error) {
    // A failed switch shouldn't leave a second badge on an otherwise unchanged account.
    if (add && usable(guild, guild.roles.cache.get(id), target)) {
      await member.roles.remove(id, reason).catch(() => {});
    }
    throw error;
  }
}

export async function pickGames(interaction, gameUrl) {
  const user = interaction.user.id;
  const guild = interaction.guild;
  const editing = interaction.isStringSelectMenu();
  if (busy.has(user)) return interaction.reply({
    content: 'Your previous selection is still saving.', flags: MessageFlags.Ephemeral,
  });
  busy.add(user);
  try {
    // A deferred update on the public announcement would replace it for everyone.
    if (editing && interaction.message?.flags.has(MessageFlags.Ephemeral)) await interaction.deferUpdate();
    else await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const fetchMember = () => guild.members.fetch({ user, force: true });
    const member = await fetchMember();
    if (member.pending || member.user.bot || isUnverified(member) ||
        !member.roles.cache.some(r => r.name.toLowerCase() === 'verified')) {
      return await interaction.editReply({ content: 'Verify in #verify first, then use /gdk roles.', components: [] });
    }
    requireGameRoles(guild);
    let current = heldGames(member);
    let notice = '';
    if (editing && interaction.customId === oldPickerId) {
      notice = 'The menu has changed. Select one game below.';
    } else if (editing) {
      const target = games.find(g => g.id === interaction.values[0]);
      if (!target || interaction.values.length !== 1) {
        throw new ServerSetupError('Select exactly one game. Reopen /gdk roles to try again.');
      }
      if (current.length === 1 && current[0] === target) {
        notice = 'Already selected.';
      } else {
        const before = current;
        try {
          await switchGame(guild, member, current, target);
        } catch (error) {
          console.warn('Game role switch failed:', error.code ?? error.name);
        }
        current = heldGames(await fetchMember());
        if (current.length !== 1 || current[0] !== target) {
          notice = 'The switch didn’t finish. Select one game to retry.';
        } else {
          const replaced = before.filter(g => g !== target);
          notice = replaced.length ? 'Replaced: ' + replaced.map(g => g.name).join(', ') + '.' : 'Saved.';
        }
      }
    }
    const status = current.length > 1 ? 'Your roles: ' + current.map(g => '**' + g.name + '**').join(', ') +
      '\nSelect one to keep. Your other game roles will be removed.' :
      current.length ? 'Your role: **' + current[0].name + '**' : 'No game selected yet.';
    const url = new URL(gameUrl);
    url.hash = 'battle/arcade';
    const link = new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel('Open GDK Games').setURL(url.href);
    return await interaction.editReply({
      content: [status, notice].filter(Boolean).join('\n'),
      components: [gameMenu(current), new ActionRowBuilder().addComponents(link)],
      allowedMentions: { parse: [] },
    });
  } finally { busy.delete(user); }
}
