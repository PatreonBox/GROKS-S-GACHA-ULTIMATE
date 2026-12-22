import { statSync } from 'node:fs';
import { createServer } from 'node:http';
import { isAbsolute, join } from 'node:path';

const mount = process.env.RAILWAY_VOLUME_MOUNT_PATH;
if (!mount || !isAbsolute(mount) || !statSync(mount, { throwIfNoEntry: false })?.isDirectory()) {
  throw new Error('Attach a Railway volume for the chat XP database.');
}

const database = join(mount, 'gdk-chat.sqlite');
const databaseFile = statSync(database, { throwIfNoEntry: false });
const hasDatabase = databaseFile?.isFile() && databaseFile.size > 0;
const hasCredentials = Boolean(process.env.DISCORD_TOKEN?.trim()) &&
  /^\d{17,20}$/.test(process.env.DISCORD_GUILD_ID?.trim() ?? '');

if (hasCredentials && hasDatabase) {
  process.env.GDK_CHAT_DB_PATH = database;
  const { supportReady } = await import('./bot.js');
  const { handleMedia } = await import('./media-posts.js');
  createServer((request, response) => {
    if (request.url.startsWith('/youtube/')) return handleMedia(request,response);
    const status = request.url === '/readyz' ? (supportReady() ? 200 : 503) : 404;
    response.writeHead(status, { 'Cache-Control': 'no-store' }).end();
  }).listen(Number(process.env.PORT || 8080), '0.0.0.0');
} else {
  if (!hasCredentials) {
    console.log('GDK AI is waiting for DISCORD_TOKEN and DISCORD_GUILD_ID in Railway Variables.');
  }
  if (!hasDatabase) console.log(`GDK AI is waiting for the chat XP database at ${database}.`);
  // Keep the volume available for import. Restart the deployment after setup.
  setInterval(() => {}, 60_000);
}
