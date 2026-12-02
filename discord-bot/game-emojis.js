import { readFile } from 'node:fs/promises';

const icons = {
  coin: { name: 'gdk_coin', fallback: '🪙' },
  gem: { name: 'gdk_gem', fallback: '💎' },
  mana: { name: 'gdk_mana', fallback: '🔷' },
  star: { name: 'gdk_star', fallback: '⭐' },
};

export async function syncGameEmojis(application) {
  const emojis = await application.emojis.fetch();
  for (const [icon, { name }] of Object.entries(icons)) {
    if (emojis.some((emoji) => emoji.name === name)) continue;
    try {
      const file = await readFile(new URL(`./assets/emojis/${icon}.png`, import.meta.url));
      await application.emojis.create({ name, attachment: `data:image/png;base64,${file.toString('base64')}` });
    } catch (error) {
      console.warn(`Could not upload the ${name} app emoji.`, error.code ?? error.name);
    }
  }
}

export function gameEmoji(interaction, icon) {
  const { name, fallback } = icons[icon];
  const emoji = interaction.client?.application?.emojis?.cache.find((entry) => entry.name === name);
  return emoji ? emoji.toString() : fallback;
}
