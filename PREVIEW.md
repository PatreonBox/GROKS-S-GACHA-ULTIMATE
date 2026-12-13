# GD Kingdom private playtest

## Play on Windows x64

1. Extract the entire ZIP into a folder you can write to. Keep the files together.
2. Double-click **START-PREVIEW.cmd** and leave its window open. The bundled version includes Node.js 24.24.0 for Windows x64. You don't need npm or a Discord login.
3. If your browser doesn't open, visit [the local launcher](http://127.0.0.1:4173/preview). Open **Groksy** for the admin seat. Each other player opens in a separate tab.
4. Press **Ctrl+C** in the launcher window when you're finished. Run the same file next time to keep your progress.

The local game listens on this computer only. It needs ports 4173–4177 and 4180. A second copy cannot run on those ports at the same time. Avoid exposing them through a tunnel or port forward. Local seats are signed in automatically.

## What to try

- **Puzzle → Geometry Wordle → Host race**. Choose 2–5 seats, 1–10 rounds and 3–7 minutes. Five minutes is the default. Use a public or code room for all five. Join from the other tabs and ready every player. Nova, Quartz and Blitz are friends of Groksy. Comet is outside that group for friends-only testing. A public test room is visible only in this local preview.
- Type a five-letter GD level or creator such as **GRIEF**. Only your board shows the letters. The first solve ends the round. On timeout or if everyone runs out of guesses, each player's best row counts. Green is worth 2 and yellow is worth 1. Equal positive scores share the round. An outright match winner who solved at least one word can earn a key.
- **Fun → Orb Roulette**. Select up to three AI cubes or host a room. The opening load is item-free, the second adds two random items, and subsequent loads add four. Duplicates are possible. Eight slots hold your unspent items. Recovery shuts down in stage 3. Test equipment changes in Economy → Cube Shop before opening a new room.
- **Fun → Harder or Easier?**. Pick a tier or vote in a room. Filters work together. Right-click cards to mark them or use Cross mode on touch. Cross matches includes all filtered pages. Undo or restore to bring cards back.
- **Mini Games → Shop**. Try a banner, frame and font. Open a human player card and change your profile visibility in Settings. The local accounts have test currency, cards and cubes. All changes stay in the playtest.
- **Geometry Dash**. Check that a completed Normal course turns gold. Endless shares 10 keys across courses per six-hour window. Each puzzle has 10 daily keys. All Wordle modes share one allowance.
- **Economy → Coming soon** unlocks at level 35. Groksy starts at 59 and Comet starts at 34.

## Saves and later updates

The local server creates a folder called **preview-saves** inside the extracted folder. Local player progress lives there. Browser preferences, such as volume, are saved separately per local address. To start from fresh test accounts, stop the preview and rename that folder. Keep it separate from public saves.

Online level thumbnails and external media may need internet access. The preview uses the same game server code with local test accounts. Production logins, external notifications, real matchmaking and live release restarts are outside this test.

## For source development

The source patch is for commit `ad359c2f0df2f89b856f7a8d04df4aeee36f90c4`. Keep it local until you are ready to publish. Run these commands from a clean Git checkout with the patch saved one folder above it.

```sh
git switch -c private/arcade-playtest ad359c2f0df2f89b856f7a8d04df4aeee36f90c4
git am ../GD-Kingdom-Source.patch
npm ci
npm run preview
```

Use Node 24. Run `npm run preview` after future edits. It builds and starts the local game with its own saves. Run `npm test` for the automated checks. Neither command publishes. Keep your working branch on your computer while testing since the remote repository is public. Publishing a release is a separate step.
