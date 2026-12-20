FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build -- --refresh-aredl
# Both startup modules run outside the main worker and need their shared wallet rules.
RUN ./node_modules/.bin/esbuild server/referrals.mjs server/game-notifications.mjs --bundle --platform=node --external:./admin-tools.js --external:./owner/* --target=node24 --format=esm --outdir=dist/server --out-extension:.js=.mjs

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/node_modules/@napi-rs ./node_modules/@napi-rs
COPY --from=build /app/server/runtime.mjs /app/server/sqlite.mjs \
 /app/server/discord.mjs /app/dist/server/referrals.mjs /app/dist/server/game-notifications.mjs /app/server/discord-roles.mjs /app/server/bug-reports.mjs \
 /app/server/private-testers.mjs /app/server/ban-status.mjs /app/server/game-http.mjs /app/server/account-deletion.mjs ./server/
COPY drizzle ./drizzle
# Exercise the shipped archive and an external media range before deployment.
RUN node --input-type=module -e "await import('@napi-rs/canvas'); await import('./server/discord.mjs'); await import('./server/game-notifications.mjs'); \
 const {default:app}=await import('./dist/server/index.js'); const {brotliDecompressSync}=await import('node:zlib'); \
 const page=await app.fetch(new Request('https://local.invalid/index.html')); \
 if(!page.ok||!brotliDecompressSync(await page.arrayBuffer()).includes('importmap'))throw Error('Missing game page'); \
 const film=await app.fetch(new Request('https://local.invalid/title/launch-lite.mp4',{headers:{Range:'bytes=8-39'}})); \
 if(film.status!==206||(await film.arrayBuffer()).byteLength!==32)throw Error('Missing video range')"
EXPOSE 8080
CMD ["node","server/runtime.mjs"]
