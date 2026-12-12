FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build -- --refresh-aredl
# Discord sign-in runs outside the main game bundle. Package its shared wallet rules too.
RUN ./node_modules/.bin/esbuild server/referrals.mjs --bundle --platform=node --target=node24 --format=esm --outfile=dist/server/referrals.mjs

FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/package.json ./
COPY --from=build /app/dist ./dist
COPY --from=build /app/server/runtime.mjs /app/server/sqlite.mjs \
 /app/server/discord.mjs /app/dist/server/referrals.mjs /app/server/discord-roles.mjs /app/server/bug-reports.mjs \
 /app/server/private-testers.mjs /app/server/ban-status.mjs /app/server/game-http.mjs /app/server/account-deletion.mjs ./server/
COPY drizzle ./drizzle
RUN node --input-type=module -e "await import('./server/discord.mjs')"
EXPOSE 8080
CMD ["node","server/runtime.mjs"]
