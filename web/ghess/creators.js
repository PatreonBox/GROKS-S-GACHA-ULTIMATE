import {gdText} from '../gd-text.js';
import {cubeFaceUrl} from '../cube-appearance.js';
import {cubeCatalog} from '../cube-catalog.js';
import {rivals} from './rules.js';
import {lineup,portrait,isCreator} from './roster.js';
export {chatBox} from './chat.js';
import {narrator as createNarrator} from './voices.js';
// Original in-game dialogue for the creator bots.
const lines={
 zoink:{
  hello:["From zero. Someone check the recording.","I warmed up with 27–100. Your move.","No start pos on e4 today.","Is the board running at 360 Hz?"],
  queen:["My queen died at 80. Again.","Queen to the end was consistent in practice.","That was my ONLY good start pos.","We’re verifying the queenless version now."],
  rook:["I needed that file for the straight fly.","There goes the easy half of the dual.","Rook down. Still a possible run.","I thought that tower had no hitbox."],
  check:["Wow that's helioplausible","HELIOPOLIS but the sun is my king flashing red.","Okay, I actually have to lock in.","That check is a one-frame orb."],
  take:["I heard the click. Didn’t see the piece go.","We lose one and keep going.","Tidal Wave just took part of my coast.","Can you do that from zero twice?"],
  castle:["That’s a very expensive checkpoint.","King behind three blocks. I’ve seen tighter gaps.","Nice transition into the ship.","You’re really trusting that corner."],
  knight:["Why is the robot doing wave inputs?","That L was cleaner than my last run.","Two up, one over. Weird click pattern.","Your horse just skipped a whole portal."],
  wave:["You’ve been practicing that diagonal.","That wave went straight through. Tidal Wave flashbacks.","That wave gap was exactly one bishop wide.","I see the Tidal Wave route."],
  promote:["That pawn went from zero to a hundred.","Okay, who verified two queens?","Your cube got further than my best.","That last rank looked free. It was."],
  clock:["Don’t look at the clock. Look at the gap.","Breathe. Last clicks of Avernus.","End nerves incoming.","You can still fluke this."],
  opening:["I can do this part with my eyes closed.","Main line? I was hoping for a secret way.","Solid first click. About 400 more.","We’re past the first spike."],
  quiet:["I might actually need a practice run.","That’s an insane demon with a very suspicious ending.","How many attempts on that setup?","I’m counting clicks down the file."],
  win:["GG, verified. Keep the raw footage.","That last input took years off my life.","We got the full run!","First clear. You taking first victor?"],
  loss:["GG. I need that last 2% in practice.","Just like 91 on Avernus. One more from zero.","You actually beat me from zero.","New best, wrong side of the board."],
  draw:["Same percentage. Same attempt.","Do we both upload the draw?","Neither of us touched the end wall.","GG. One more run to settle it?"],
  chat:["Chat, that one goes in the highlights.","I’m reading this between clicks.","No level requests mid-run, please.","I saw that. Back to the wave."],
  salute:["Yo. Did the clicks come through?","Hi! You’re here just in time for attempt one.","GG. Give me a second to save the replay.","Hey, I’m still at zero. Perfect timing."],
  reference:["I said Heliopolis, my pieces heard “hide behind the sun.”","The sun in Heliopolis is easier to stare at than a hanging queen."],
  blunder:["Wait, {san}? I had a whole different run in my head.","I’d put a start pos just before {san}.","Oh. I might actually get away with this now.","You had the hard part down and then clicked there?"],
  oops:["I fluked the hard part and died to {san}.","Yeah, that input was mine. No excuses.","Why did I think {to} was safe for even a second?","Can we cut the recording before {san}?"],
  myPromotion:["{to} to 100! That pawn’s a {piece} now.","Finally got my pawn through the last transition.","Verified the {piece} route on {to}. One attempt."],
  under:["A {piece} on {to}? I didn’t practice that version.","You picked the alternate ending on purpose?","I was ready for a queen. This is way weirder."],
  myQueenTake:["Your queen just got a new best on {to}.","I was staring at that queen for three moves."],
  ep:["That pawn was still in the hitbox, I swear.","En passant. One frame window, basically."],
  fork:["That knight on {to} just killed two runs.","How am I meant to dodge both of those?"],
  praise:["I would absolutely watch a replay of {san}.","That line was so tight. Nice."],
  mistake:["{san} looked cleaner in practice, huh?","I think you clicked a beat early there."],
  myCheck:["Check. Tiny gap for your king.","{san} landed. You still alive over there?"],
  premove:["{san} was buffered, wasn’t it?","That’s Tidal Wave muscle memory."],
  tidal:["Ten deaths past 88% on Tidal Wave. I still hate the last few clicks.","Verifying Tidal Wave was easier than keeping this queen alive."],
  avernus:["Avernus took me 27,732 attempts. You get one shot at this fork.","I got to 91 on Avernus before I verified it. Please let me finish this endgame."]
 },
 doggie:{
  hello:["Recording? Good. Let’s get a run.","Today I try to keep all sixteen pieces for ten seconds.","Doggie December, but it’s a chessboard.","If this goes terribly I’m editing it out."],
  queen:["I'm in grief..","Queen at 97. I can’t watch the replay.","Give me a second. That was the entire thumbnail.","Icedcave, can we nerf that square?"],
  rook:["My rook just made the death montage.","No tower, no problem. Small problem.","I wish I could trim that out of the VOD.","I let go of straight fly for a second."],
  check:["Can we cut to a different attempt?","I survived Greafer for this?","That check had Slaughterhouse audio.","Guys, the king is fine. Probably."],
  take:["There’s the first clip of the fail compilation.","I was attached to that one.","I’m saving that sound for the edit.","That was my emotional support piece."],
  castle:["A safe spot? I forgot those existed.","Nice cut. Where’d the king go?","Your rook got a promotion to security.","I should’ve built one of those."],
  knight:["That jump needs a slow-motion replay.","Can I borrow your robot for the last click?","That horse has places to be.","I hate how good that L looks."],
  wave:["We’re in the wave part of GRIEF already?","Someone turn the music down for this diagonal.","That is a VERY long hold.","My wave usually ends a bit sooner."],
  promote:["That pawn survived the whole verification.","Okay, roll the credits for that cube.","And I thought the last click would be easy.","New icon unlocked on camera!"],
  clock:["I’ve edited longer pauses than this.","That’s barely enough time to get through Greafer.","Breathe. You’ve still got time for one clean click.","That ticking is going in the intro."],
  opening:["This is the bit before the music gets loud.","I know this opening from a very short game.","That pawn’s already doing better than me.","We’re keeping the intro in."],
  quiet:["This is where I’d put an incredibly dramatic zoom.","Can I get a checkpoint right here?","This layout felt easier in the showcase.","An unusually peaceful moment in the grind."],
  win:["GG! I’m leaving the reaction in.","That’s the run we were waiting for.","We survived the ending this time!","Okay, that one deserves a full upload."],
  loss:["GG. I’m putting sad piano over this.","97 again. I’m keeping that attempt in the video.","That ending hit harder than the drop.","You got the clear. I’ll edit the highlights."],
  draw:["We really did all that for half a point.","Okay, split-screen reactions.","That ending needs a part two.","A tie? Good enough for the thumbnail."],
  chat:["Thanks for sticking around for the grind.","I’ll read that back in the edit.","I need to save this chat replay.","Give me one second, I’m laughing."],
  salute:["Hey chat. We got a contender.","Yo! Let me turn the clicks up.","GG, clipping that for later.","You made it before the first fail. Barely."],
  reference:["That queen had a whole role in the next highlight video.","I should probably put my queen somewhere safer."],
  blunder:["Oh wait. Are you sure about {san}?","I thought I was cooked until you played {san}.","I know that feeling. I’ve died there too.","Hold on. Is that a way back in for me?"],
  oops:["I spent all that time thinking and still played {san}.","I need a short break after that one.","Oh no. I saw it the second I let go.","{to} looked fine until my piece actually landed."],
  myPromotion:["MY PAWN MADE IT. I was holding my breath.","I just got a {piece} out of that tiny pawn!","Made it all the way to {to} without dying."],
  under:["You really trust that {piece}, huh?","No queen? I was already preparing to be in grief.","I have no idea what a {piece} on {to} means for me."],
  myQueenTake:["Your queen’s gone. We can be in grief together.","I finally got the queen on {to}. My hands are shaking."],
  ep:["Wait, which square did the pawn disappear from?","En passant still scares me a little."],
  fork:["One knight and I have two problems now.","Please tell me that fork was an accident."],
  praise:["{san} was so good I forgot it’s my turn.","Okay, you earned that one. That was clean."],
  mistake:["I’ve made that exact {san} mistake before.","You can come back from that. Trust me."],
  myCheck:["{san} is check! I actually saw that one.","I get to be the one giving check for once."],
  premove:["I blinked. When did you play {san}?","Okay, you’ve definitely practiced that part from a start pos."],
  grief:["Two fails at 97 on GRIEF. That’s why I check the last move twice.","Over 900 hours of GRIEF streams. I can spare a minute on this position."],
  greafer:["Greafer is ten seconds of GRIEF. Longest ten seconds of my life.","65 to 75 on GRIEF. That’s where I’d put a start pos."]
 },
 trick:{
  hello:["Let’s see who gets first victor.","First victor on Tidal Wave. Let’s see who gets there first today.","Firework took 234k attempts. I can spare one here.","Start the timer. I like a race."],
  queen:["That fuse went off in my hand.","Queen gone. I’ve won harder races.","I was saving her for the finale.","Right. We’re doing the hard route."],
  rook:["One less launch tower.","You found the weak file before I did.","Rook takes a very early retirement.","My fireworks budget just got cut in half."],
  check:["That’s a short fuse.","I see the spark. Where’s the follow-up?","That one woke me up.","Fine, you get the first shot."],
  take:["Clean take. I’ll try to beat the timing.","You got there a click early.","Okay. Race is on.","The trade looks different from this side."],
  castle:["Think that wall can handle a Firework?","Castle now. Race later.","You picked the short way to safety.","King’s tucked in for the finale."],
  knight:["Robot over the barricade. Nice.","That jump cuts the corner perfectly.","I was one tempo off that route.","You’re racing my bishop with a knight?"],
  wave:["That diagonal goes straight into the Abyss.","KOCMOC wave in eight tiles.","Good line. Tight exit.","Your bishop took the express route."],
  promote:["First victor on the eighth rank.","That cube actually finished the race.","Guess I’m racing a second queen.","Promoted before the grand finale."],
  clock:["Ten seconds is a surprisingly long segment.","This is giving me Tidal Wave at 95 again.","No practice. Race the timer.","Don’t spend the whole clock on one timing."],
  opening:["We know the first few timings.","That’s the route my last rival took.","Early center. No warm-up.","You’re already a tempo into the race."],
  quiet:["Quiet before the fireworks.","I’m looking for a faster line.","I thought this position would be louder.","That setup’s got a very long fuse."],
  win:["GG. That’s the finale.","From zero, all the way through the finale. GG.","Beat you to the end screen by one move.","Verified, with a little time to spare."],
  loss:["You lit the fuse first. GG.","First victor is all yours.","That finish was worth the attempts.","You beat me to the last click."],
  draw:["Photo finish. Still can’t split us.","Same time, same score. Run it back.","I brought fireworks for a draw?","Half a point each. Fair race."],
  chat:["I can read and race. Mostly.","Put that on the end screen.","I’ll race you on that one too.","Good timing on the message."],
  salute:["Yo. Ready for a first-victor race?","Hey, I’ll start the stopwatch.","GG! Race you back to the start.","Welcome in. The finish line’s on the eighth rank."],
  reference:["Firework was a long grind. This time I get a clock.","Firework without the finale is just my opening.","Save one Firework for the promotion screen.","I can feel the last clicks of Firework every time I see a mate in two."],
  blunder:["I was waiting for a spark. {san} might be it.","You had me on defense right up to {san}.","That move might’ve lit the fuse for me.","Run that last click back. What happened on {to}?"],
  oops:["Set off the Firework way too early.","That’s a spectacular way to throw a position.","I calculated everything except the reply to {san}.","Well, {san} just blew up in my face."],
  myPromotion:["There’s the finale. A {piece} on {to}.","My pawn just reached the drop.","It took eight ranks to light that fuse."],
  under:["A {piece}? Nice switch-up at the end.","You went for style points on {to}.","I was braced for a queen and you played {san}."],
  myQueenTake:["Got your queen! Now the real game starts.","Your queen walked straight into the finale on {to}."],
  ep:["One move to catch that pawn, and there it goes.","En passant is such a good little jump cut."],
  fork:["I can see both fuses. I only get to cut one.","That knight on {to} has excellent timing."],
  praise:["{san} deserves a replay in slow motion.","{san} was cleaner than my last Firework inputs."],
  mistake:["You might want that tempo back.","{san} gave me some breathing room."],
  myCheck:["Check! That’s the first spark.","Your king just got a front row seat."],
  premove:["You queued {san} before the beat even dropped.","Now that was fast. I barely let go."],
  firework:["CherryTeam built Firework. I spent 234k attempts getting it verified.","I can still hear the last clicks of Firework when I see mate in two."],
  tidal:["Zoink verified Tidal Wave. I got first victor. Your turn.","I had 95 on Tidal Wave before I beat it. Can we skip the ending nerves?"]
 },
 conix:{
  hello:["Ship controls on a chessboard. What could go wrong?","The pink cube is supervising this run.","Left click to fly. Wait, why’s it moving a pawn?","I brought the plush for moral support."],
  queen:["Who let my queen fly into the ceiling?","Queen down. Plush is taking over.","That was a mini ship gap, apparently.","I just crashed the most expensive ship here."],
  rook:["Don't worry my ship is harder","You took the runway!","My rook just failed straight fly.","Fine. I’ll fly the other file."],
  check:["Stop putting spikes under my crown.","I’m flying upside down now.","Was that gap even possible?","The plush saw that before I did."],
  take:["Okay, one passenger just fell off.","That piece had no seat belt.","I swear I released in time.","You bonked it right on the corner."],
  castle:["That’s a very fancy hangar.","Can I park my ship in there?","Castle looks cozy. Needs a plush.","You just built a straight-fly tunnel."],
  knight:["My ship does NOT turn like that.","What key makes the ship jump in an L?","Robot pilot, you’re hired.","That corner would’ve clipped my wing."],
  wave:["Wave players get diagonals. Ships get gravity.","I tried following that line. Hit the floor.","That bishop’s got a better flight path than me.","Show me that one in mini mode."],
  promote:["That cube got its pilot license!","You flew the pawn all the way across?","One more passenger for the return flight.","That’s a very shiny upgrade for a cube."],
  clock:["You have time for one ship challenge.","Okay, now I remember why it’s called Cold Sweat.","We’re flying on fumes here.","Last gap. Don’t overhold."],
  opening:["We have lift-off.","First obstacle cleared. I can see the runway now.","That pawn’s my new co-pilot.","You’re taxiing down my runway."],
  quiet:["Straight fly would be easier without the pieces.","Anyone else holding their breath?","The pink cube has a better plan than I do.","How do you practice this in GDSR?"],
  win:["GG, landed it!","The plush gets the trophy.","Smooth landing. Slight damage to the board.","I’m submitting that as a ship challenge."],
  loss:["GG. I overheld.","I beat Rockbottom and lost to that. GG.","You win. The plush demands a rematch.","I hit the last spike in the hangar."],
  draw:["Both ships landed at the same time.","The plush calls it even.","We ran out of runway together.","Draw? I’ll take a soft landing."],
  chat:["The cube plush says hi back.","Saving that for the next ship stream.","Chat, please let me focus on landing.","I almost crashed reading that."],
  salute:["Hello from the flight deck.","Hey! Pick a lane and I’ll fly the other one.","GG. That landing had style.","Welcome aboard. The seatbelt light means check."],
  reference:["The ship challenge starts where the rook runs out of runway.","No, the plushie cannot fly the ship. We tried.","One block of space? Plenty for a ship. Terrible for a king.","My ship has two controls. This thing has sixty-four."],
  blunder:["You left a gap on {to}. I might fit a ship through it.","Wait, {san}? I thought you had me boxed in.","That looked like a perfectly good run until {san}.","That’s a rough landing on {to}. You okay?"],
  oops:["I’m blaming that one on the plush steering.","No idea why I thought I could land on {to}.","How did I crash on a straight line?","I can’t even look at {san}. Turn the plush around."],
  myPromotion:["Look at my tiny pawn all grown up on {to}.","The plush army just got a {piece}.","Smooth landing. My pawn made it to {to}."],
  under:["A {piece} on {to}? You took the scenic route.","I respect the decision to skip the queen.","That pawn just unlocked a very specific skin."],
  myQueenTake:["Your queen just landed in the plush pile.","I’ve got your queen. I’ll put her next to the cube."],
  ep:["I swear that pawn left a trail behind it.","That was a very sideways way to lose a pawn."],
  fork:["That horse just put two dents in my ship.","My pieces are tangled up worse than Cobwebs."],
  praise:["{san} was smoother than my best straight fly.","That gap was tiny. You flew straight through it."],
  mistake:["A little turbulence after {san}.","That square looked safer from above, huh?"],
  myCheck:["Your king’s in my flight path. Check!","Clear the runway. {san} is check."],
  premove:["Already on {to}? Did you bring a speed portal?","You buffered {san}. I saw that."],
  cold:["Cold Sweat was my first list demon. Still get the same nerves in time trouble.","Cold Sweat at 100 felt so good. Imagine doing it with a chess clock."],
  rock:["Rockbottom by bims. I got the 100 and my hands needed a break.","I beat Rockbottom and somehow this one rook is in my way."],
  webs:["I made a whole movie out of beating Cobwebs. How long’s this game going to be?","Cobwebs is done. Now I’ve got to untangle these pieces."]
 },
 colon:{
  hello:["There are three coins on this board. I made that up.","I’m reviewing the level design of your opening.","Who decided the robot should be a knight?","Eight by eight. Finally, a consistent grid."],
  queen:["My queen had zero warning indicators.","That death is going in the thumbnail.","I have several notes about that hitbox.","A queen is a very expensive tutorial."],
  rook:["You removed the Dash spider. Thank you?","My rook was load-bearing.","That file needed an indicator and a playtester.","There goes the entire second act."],
  check:["This check is criminally unsightreadable.","Pause. Rewind. Where was I meant to look?","A red highlight! Actual visual feedback!","I’d give that check a better camera cue."],
  take:["I would have put a coin there.","One down. Somewhere there’s a third coin route.","That was readable. I still died.","Good hitbox. Terrible news for me."],
  castle:["Castling is a secret way with documentation.","Two pieces move at once. Where’s the indicator?","I like how the rook teleports with no transition.","Two pieces in one input. Very efficient."],
  knight:["A knight is a spider with extra steps.","An L with no indicators. Classic.","Finally, a jump arc worth explaining.","I’m drawing that path on screen in post."],
  wave:["That diagonal is actually readable. Good job.","That wave needs a coin off the main path.","A bishop’s hitbox is an entire color.","No mirror portal required. I approve."],
  promote:["An unlock that actually rewards the player!","You can choose a knight. Nobody tells you that.","The pawn gets an icon kit at the end?","That’s a pretty good incentive to explore."],
  clock:["I need longer than that for my intro.","We’re cutting the coin analysis for time.","Please don’t add a speed portal right now.","The clock is now the hardest part."],
  opening:["Reasonable first jump. You’re ahead of Generation Retro.","At least the opening teaches the mechanic.","I’m giving this tutorial a provisional pass.","Very orderly. Let’s see how long that lasts."],
  quiet:["That move deserves its own chapter.","This board has fewer bugs than I expected.","Is this intentional or a secret route?","I just noticed all the dark squares line up."],
  win:["GG! I’ll put the solution after the spoiler warning.","That ending actually paid off the setup.","One attempt, zero coins. Still counts.","I think the final section works."],
  loss:["GG. The level is good. The playtester is the problem.","I’ll need a forty-minute video to explain this.","You hid the solution in plain sight.","I have been thoroughly sightread."],
  draw:["A tie. I have a few suggestions for the ending.","We both get half a coin?","I checked the rules. Apparently this counts.","Draw screen could use a sound effect."],
  chat:["That’s going in the pinned comment.","Allow me to overanalyze that emoji.","I have a whole paragraph about this.","Interesting feedback. I’m adding a chapter."],
  salute:["Welcome to my unnecessarily long opening analysis.","Hi! That greeting was very readable.","GG. I have notes on the ending.","Hello! We’re already two minutes into the intro."],
  reference:["A hidden threat needs a hint. Even a tiny arrow would help.","I’m adding a warning sign to that spider."],
  blunder:["I need to pause the video at {san}.","That move is going in the chapter about indicators.","I think {to} could’ve used a warning sign.","Was {san} the intended route? Genuine question."],
  oops:["I spent ten minutes explaining this and then played {san}.","Editor, please zoom in on my terrible decision.","That’s going straight into the corrections section.","I would like to retract my entire opinion of {to}."],
  myPromotion:["One pawn, eight ranks, and a very satisfying {piece}.","Found the secret exit on {to}. It gives you a {piece}.","That’s how you reward a player for reaching the end."],
  under:["A {piece}! Finally, somebody reads the other options.","You went for the optional route on {to}.","There are four promotion buttons and you actually used that one."],
  myQueenTake:["So that’s where you hid the queen.","Queen collected. There’s no achievement, I checked."],
  ep:["En passant really needs a tutorial popup.","Try explaining that capture without pointing at the screen."],
  fork:["That knight has two hitboxes and both of them work.","Two paths, both fatal. Great coin placement."],
  praise:["That was incredibly readable and I still missed it.","{san} gets a whole chapter. Nicely done."],
  mistake:["The route through {to} could use a playtest.","I’d put a practice checkpoint before {san}."],
  myCheck:["Check. The king indicator is doing its job.","{san} comes with a mandatory detour."],
  premove:["I didn’t even finish explaining the last move.","You sightread that before it was on screen."],
  coins:["I reviewed all 81 secret coins. I’m still looking for the first one on this board.","If the coin path is just losing a rook, I’m giving it an F."],
  retro:["Generation Retro has better warning signs than that fork.","Generation Retro, but every arrow points at my king."]
 },
 creatorgoal:{
  hello:["Today we’re making chess in every GD update.","Open the editor. We’re building a checkmate.","I made a level with 32 moving objects.","Start with an empty grid. Okay, slightly less empty."],
  queen:["Who toggled my queen off?","I forgot to lock the queen layer.","Can we undo that delete trigger?","My most expensive object just despawned."],
  rook:["I was using that tower as a camera reference.","There goes my move trigger target.","Rook deleted. The layout still works, I think.","That was holding up the whole build."],
  check:["Okay, adding a collision trigger right here.","That check needs a camera zoom.","You found a bug in my defense.","The test button just turned red."],
  take:["I’ll put that on a separate layer next time.","One object closer to the limit. In reverse.","Your pickup trigger works perfectly.","I should’ve saved a copy first."],
  castle:["That’s two move triggers on one group.","Two move triggers, one group. Nice.","Nice synchronized movement.","I’d build that castle in 1.0 with basic blocks."],
  knight:["X by two, Y by one. Easy to build.","You used a move trigger with a delay, right?","That jump would need two groups before 2.2.","Robot animation looks good in preview."],
  wave:["I can make that diagonal with a single follow trigger.","Wave portal on a chessboard. I like it.","That path is perfectly snapped to the grid.","This part looked very different in 1.9."],
  promote:["Toggle pawn off, toggle queen on. Done!","You just built a custom gamemode.","New group ID for the promoted piece.","That’s a clean transformation effect."],
  clock:["Let’s speed-build the ending.","I need a timewarp trigger immediately.","We have seconds to finish decorating.","I’m hiding the editor UI for this part."],
  opening:["We start with the basic blocks.","Simple layout first. Effects later.","This part works all the way back in 1.0.","Good spacing on those first objects."],
  quiet:["I’d add a little glow here.","Is that a layout or the final deco?","Imagine this with 2.2 camera controls.","Let’s preview that section one more time."],
  win:["GG. Now we decorate the checkmate.","It works! I’ll make a tutorial.","Verified and ready to upload.","That took fewer groups than expected."],
  loss:["GG. Back to the editor.","I just made an impossible level for myself. GG.","You broke the level in playtesting. Perfect.","I need to rebuild the last section."],
  draw:["Two end triggers fired together.","We built a loop. That’s impressive.","Draw detected. Resetting all groups.","I’m saving both versions."],
  chat:["I could build that into the level.","Good suggestion for part two.","Let me put that in a text object.","That’s a comment I’d heart."],
  salute:["Hey! Open a fresh level and follow along.","Welcome back. I’ve turned the grid on for us.","GG. Let’s save a copy before we change anything.","Hi! You build the layout, I’ll handle the triggers."],
  reference:["Yes, I could build chess in the editor. No, I don’t have enough group IDs left.","One toggle trigger could fix this entire position.","Editor tip. Lock the layer with your king before selecting all.","I’d call this a layout, but somebody already added glow."],
  blunder:["Did we leave {to} in the wrong group?","I might undo {san} in the editor if I were you.","That move opened a path I didn’t think I had.","You had the whole layout working until {san}."],
  oops:["I need Ctrl+Z on that one.","I moved the wrong group. That’s on me.","How did {san} pass the playtest?","I built that whole setup and broke it with one click."],
  myPromotion:["Spawn trigger on {to}. One new {piece}.","My pawn finished the layout! Time to decorate.","I just upgraded that pawn into a {piece}."],
  under:["A {piece} instead of a queen? Custom setup, I like it.","You changed the default output on {to}.","Now I want to see what you’re building with that {piece}."],
  myQueenTake:["Your queen just hit my toggle trigger.","I’ll move that queen to the hidden layer."],
  ep:["En passant is basically a one-use collision trigger.","That pawn’s hitbox was one tile behind it."],
  fork:["Two groups linked to one knight. Clever.","That fork on {to} messed up my whole layout."],
  praise:["{san} is the sort of setup I’d save as a preset.","I’d save {san} as a custom object."],
  mistake:["Looks like {to} could use a second pass.","Did you mean to leave that opening after {san}?"],
  myCheck:["I wired {san} to your king. Check!","That check took a little setup."],
  premove:["You had {san} on a spawn delay of zero.","There’s the 5x speed portal."],
  updates:["I built an impossible level in every update from 1.0 to 2.2. Now try castling in 1.0.","I’d start in 1.0 and save the moving pieces for a later update."],
  speed:["I made a 5x speed Extreme Demon. Bullet still feels faster.","At 5x speed you’d premove this entire game."]
 },
 groks:{
  hello:["Plaza’s packed. I saved you a board.","One game before the next clan relay?"],
  salute:["Hey, good luck!","Let’s go!","GG, thanks for the game."],
  reference:["I’ll meet you by the fountain after this.","A kingdom full of cubes and I get eight pawns."],
  check:["My king’s going back in the GD House.","{san}? Give me a second."],
  myCheck:["Found a gap. Check.","Your move. Watch the back rank."],
  praise:["I’m saving {san} for the trailer.","That’s the move I’d pause the replay on."],
  castle:["You moved the whole house.","That rook finally has a job."],
  blunder:["Try another line at {san} in review."],
  take:["You’re clearing this board like a clan quest."],
  wave:["Same timing as the shard. Wait for the diagonal."],
  clock:["No more warm-up. Watch the seconds."],
  premove:["Did you queue the whole opening?"],
  rook:["That tower took me forever to upgrade."],
  queen:["There goes my best pull."],
  win:["GG! Try a different line in review."],
  loss:["You got me. Rematch?"],
  draw:["Same score. We need a tiebreak."],
  rhythm:["You take the hammer. I’ll take Cube Break.","If I miss that last nail again, I’m staying here."],
  chat:["Show me on the board.","One sec. I’m counting something."]
 }
};
export const narrator=()=>createNarrator(lines);
export {preview,planMove,nextPlan,paintPlans} from './plans.js';
export {arrowTool,liveReview} from './live.js';

export const all=lineup(rivals);
const trick=cubeCatalog.find(c=>c.kit==='232');
let trickFace;
if(trick)cubeFaceUrl({...trick,palette:{primary:'#f5b7e3',secondary:'#575064'}}).then(url=>{
 trickFace=url;document.querySelectorAll('[data-trick]').forEach(img=>img.src=url);
}).catch(()=>{});
export function face(id){return id==='trick'&&trickFace?trickFace:portrait(id,all[id]||all.normal)}
export function icon(id){
 const bot=all[id];
 return '<img alt="" '+(id==='trick'?'data-trick ':'')+'src="'+(id==='trick'&&trickFace||portrait(id,bot))+'">';
}
export function choices(active,shelf=false){
 return '<div class="'+(shelf?'arcade-difficulties':'gh-switch')+' gh-bots" role="group" aria-label="Choose a bot">'+Object.entries(all).map(([id,b])=>
  '<button type="button" '+(shelf?'class="outline" data-arcade-difficulty="'+id+'"':'data-setting="difficulty" data-choice="'+id+'"')+
  ' aria-pressed="'+(active===id)+'" aria-label="'+b.level+(isCreator(id)?' '+b.rating+' Elo':'')+'">'+icon(id)+
  '<span><strong>'+b.level+'</strong><small>'+(isCreator(id)?b.rating+' Elo':b.range.join('–'))+'</small></span></button>').join('')+'</div>';
}
export const creator=isCreator;
export function setting(id,title,on,locked=false){
 return '<label class="gh-choice"><input type="checkbox" data-pref="'+id+'" '+(on?'checked ':'')+(locked?'disabled':'')+'><span>'+title+'</span></label>';
}
export function searchPanel(clock){
 return '<div class="gh-wait gh-panel"><h2>'+gdText('Quick match','gold')+'</h2><p>'+clock+' · Random color</p><div class="gh-finding">'+icon('zoink')+icon('conix')+icon('doggie')+'</div><strong role="status">Finding an opponent…</strong><p>Searching this time control. A creator bot will step in after <b data-expiry></b>.</p><button class="primary" data-fallback>Play a bot now</button><button class="outline" data-cancel>Cancel search</button></div>';
}
