# GD Kingdom

Open packs, collect level cards, train fighters, and play the campaign or Army mode. The server rolls packs, saves progress, and verifies battle rewards and leaderboard entries.

## Run locally

Use Node.js 24. Run `npm ci` and `npm run dev` for a preview. Run `npm test` to build the game and check the server rules. The media and level catalog are supplied in the bundled assets, which the build extracts automatically.

## Game address

The main game link is [geodashkingdom.com](https://geodashkingdom.com). Railway runs the server behind Cloudflare. Set `GAME_PUBLIC_ORIGIN` to the main HTTPS origin without a trailing slash. Set `GAME_LEGACY_ORIGIN` to the previous HTTPS origin to redirect old links. Keep the previous hostname attached while Discord uses it.

If Discord has only the previous callback registered, set `DISCORD_CALLBACK_ORIGIN` to that previous origin. Both hosts must reach the same server process. The server holds the validated response in memory for at most 60 seconds and redirects to the game callback with no query string. Only the browser with the original sign-in cookie can complete that exchange. A restart during the handoff requires a fresh sign-in. Once `https://geodashkingdom.com/api/auth/discord/callback` is registered with Discord, remove `DISCORD_CALLBACK_ORIGIN` to use it directly. Local builds do not require these variables.

Normal sign-in requests only Discord's `identify` permission. To claim the optional server membership reward, open Notifications and select **Verify Discord membership**. The game requests membership access only for that check.

## Run on Railway

Deploy the `main` branch using the supplied Dockerfile. Attach a volume at `/data` and generate a public domain. The service uses Railway's mount path for SQLite and reports readiness at `/health`.

Set `GAME_ADMIN_DISCORD_ID` to the owner's Discord ID and `GAME_OWNER_ONLY=1` to run an invite-only playtest. The owner can grant and revoke invitations under **Settings → Admin Tools → Playtest access** without restarting the server. Exact usernames bind to a Discord ID on verified sign-in. An invitation by Discord ID is bound immediately. The allowlist persists on the game volume and takes precedence over fallback usernames in `GAME_PRIVATE_TESTERS`. During a private test the leaderboard includes the owner and invited players with existing saves. Outside a private test, `GAME_PLAYER_LEADERBOARD_HIDDEN=1` hides player rankings.

The hosted game loads currency and progress from server saves. Players sign in to resume their online profile.

## Discord sign-in

Set `DISCORD_CLIENT_ID` to the app's Application ID. Register `<public game origin>/api/auth/discord/callback` under OAuth2 Redirects in the Discord Developer Portal. The server uses the authorization code flow with PKCE and requests the `identify` scope. On first sign-in a Discord account claims the current online guest save when the account has no existing save.

After Discord grants the application the `relationships.read` scope, set `DISCORD_FRIEND_SUGGESTIONS=1` to enable the optional **Connect Discord friends** action. Players grant this scope separately in Friends. Only matching game accounts appear. Matches expire after 15 minutes or on logout.


## Rare reveal audio

The tier mixes combine original synth layers with excerpts from [Logo Reveal Intro](https://pixabay.com/sound-effects/film-special-effects-logo-reveal-intro-352299/), [Logo Reveal](https://pixabay.com/sound-effects/film-special-effects-logo-reveal-199582/), and [Clean Logo Reveal](https://pixabay.com/sound-effects/film-special-effects-clean-logo-reveal-139678/) by Universfield, and [Epic Flute Reveal Logo](https://pixabay.com/sound-effects/film-special-effects-epic-flute-reveal-logo-201062/) and [Epic Cinematic Reveal Logo](https://pixabay.com/sound-effects/musical-epic-cinematic-reveal-logo-201065/) by BreakzStudios. The source effects use the [Pixabay Content License](https://pixabay.com/service/license-summary/). When a card has its own music clip, the reveal links to the artist's track.

The audiovisual reveals for Amethyst, andromeda, FOREST OF SPIKES, KILLSTEALER, Based After Based, and METROPOLIS with their respective level music are licensed [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/). Track credits and licenses are linked inside each reveal. Waterflame's source recordings are also listed on the [artist's channel](https://www.youtube.com/user/waterflame89).

The chest mixes combine original sound layers with Pixabay excerpts. Legendary uses [Reveal Logo (Bumper)](https://pixabay.com/sound-effects/musical-reveal-logo-bumper-524252/) by AleXZavesa. Mythic and Secret use [Radiant Shine](https://pixabay.com/sound-effects/film-special-effects-radiant-shine-logo-reveal-sound-effect-530583/) and [Modern Minimal](https://pixabay.com/sound-effects/film-special-effects-modern-minimal-logo-reveal-sound-effect-530581/) by ThunderMotion. Ancient, Exotic, Celestial, and Apex use the flute, [Sci-Fi Intro](https://pixabay.com/sound-effects/film-special-effects-sci-fi-intro-logo-reveal-227279/), [Sci-Fi Intro 4](https://pixabay.com/sound-effects/film-special-effects-sci-fi-intro-logo-reveal-4-227278/), and Epic Cinema Reveal Logo (543747) samples by BreakzStudios. Divine uses [Magical Reveal Start](https://pixabay.com/sound-effects/film-special-effects-magical-reveal-start-388923/) by freesound_gamestudio. Impossible uses Dramatic Reveal Riser 12 (538601) by AberrantRealities. Singularity adds [Cinematic Boom Suspense Reveal Bass](https://pixabay.com/sound-effects/film-special-effects-cinematic-boom-suspense-reveal-bass-341997/) by kalsstockmedia.
