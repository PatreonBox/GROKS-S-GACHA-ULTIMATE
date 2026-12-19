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
export const pickerId = 'gdk:likers:v1';
const reason = 'GDK game favorites';
const choices = new Map();
const busy = new Set();

export function roleStore(db) {
  db.exec(`CREATE TABLE IF NOT EXISTS gdk_game_roles (
    guild TEXT NOT NULL, game TEXT NOT NULL, role TEXT NOT NULL UNIQUE, PRIMARY KEY (guild,game))`);
  const read = db.prepare('SELECT role FROM gdk_game_roles WHERE guild=? AND game=?');
  const save = db.prepare('INSERT INTO gdk_game_roles VALUES (?,?,?) ON CONFLICT(guild,game) DO UPDATE SET role=excluded.role');
  return { get: (guild,game) => read.get(guild,game)?.role, set: (guild,game,role) => save.run(guild,game,role) };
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

export async function pickGames(interaction, gameUrl) {
  const editing = interaction.isStringSelectMenu();
  const user = interaction.user.id;
  const guild = interaction.guild;
  const notice = content => interaction.reply({ content, flags: MessageFlags.Ephemeral });
  if (busy.has(user)) return notice('Your previous selection is still saving.');
  busy.add(user);
  try {
    if (editing) await interaction.deferUpdate();
    else await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const member = await guild.members.fetch({ user, force: true });
    if (member.pending || member.user.bot || isUnverified(member) ||
        !member.roles.cache.some(r => r.name.toLowerCase() === 'verified')) {
      return await interaction.editReply({content:'Verify in #verify first, then use /gdk roles.', components:[]});
    }
    const available = games.filter(g => usable(guild, guild.roles.cache.get(choices.get(g.id)), g));
    if (!available.length) throw new ServerSetupError('Game roles aren’t ready yet. Try /gdk roles again shortly.');
    let changed = 0;
    if (editing) {
      const selected = new Set(interaction.values);
      for (const key of selected) if (!available.some(g => g.id === key))
        throw new ServerSetupError('That list has changed. Open /gdk roles again.');
      for (const game of available) {
        const id = choices.get(game.id);
        const wanted = selected.has(game.id);
        if (member.roles.cache.has(id) === wanted) continue;
        if (!usable(guild, guild.roles.cache.get(id), game)) throw new ServerSetupError('A role changed. Reopen /gdk roles.');
        // Single-role endpoints keep unrelated assignments and concurrent staff updates intact.
        if (wanted) await member.roles.add(id, reason);
        else await member.roles.remove(id, reason);
        changed++;
      }
    }
    const picked = new Set(editing ? interaction.values : available.filter(g => member.roles.cache.has(choices.get(g.id))).map(g => g.id));
    const menu = new StringSelectMenuBuilder().setCustomId(pickerId).setPlaceholder('Choose your favorite games')
      .setMinValues(0).setMaxValues(available.length)
      .addOptions(available.map(g => ({label:g.name, value:g.id, description:g.description, default:picked.has(g.id)})));
    const url = new URL(gameUrl);
    url.hash = 'battle/arcade';
    const link = new ButtonBuilder().setStyle(ButtonStyle.Link).setLabel('Open GDK Games').setURL(url.href);
    const status = editing ? (changed ? 'Saved! ' : 'Already saved. ') : '';
    return await interaction.editReply({
      content: '**Your GDK favorites** · ' + status + picked.size + ' selected\nPick any number of games. Deselect to remove a role. Your linked GDK profile updates after a short delay.',
      components: [new ActionRowBuilder().addComponents(menu), new ActionRowBuilder().addComponents(link)],
      allowedMentions: { parse: [] },
    });
  } finally { busy.delete(user); }
}
