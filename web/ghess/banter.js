import {rivals} from './rules.js';

// Lines react to what just happened. The server's clock and search never wait for the UI.
const voices={
 easy:{
  low:['I brought a practice checkpoint. Is that legal?','My whole opening is vibes.','Wait, which one is my king?','I just clicked the shiny one.'],
  high:['Hold up. I know one opening.','I beat Stereo Madness. I can do this.','My robot has a plan. I don’t.','I practiced that one in the editor.'],
  start:['Go easy. My last coach was a jump pad.','Attempt 1. What could go wrong?','Wait, we get TWO spiders?'],
  loss:['Yeah I needed that.','Bro took my lunch money.','Chat, is there an undo orb?'],
  end:['Okay, run it back. I just learned diagonals.','GG! I almost had a plan.']
 },
 normal:{
  low:['That move has serious auto-level energy.','I should’ve put a checkpoint here.','This is getting less sightreadable.','My queen just turned off hitboxes.'],
  high:['That’s a very brave square.','Is this theory or are we both lost?','Nice setup. Where’s the drop?','My wave has been waiting for this.'],
  start:['No practice mode. Just us and the clock.','Let’s see if you can sightread this.','Three coins if you win. Kidding.'],
  loss:['Bro thinks this is a free shop.','That was a sacrifice. Probably.','Okay, clean click.'],
  end:['GG. That endgame needs a verifier.','Run it back before I check the replay.']
 },
 hard:{
  low:['I saw that in the editor.','You sure you verified this route?','Okay, that made me calculate.','You’re cooking. Watch the back rank.'],
  high:['Your next three clicks better be frame perfect.','That move comes with a receipt.','I found a secret way.','I’m counting defenders. Are you?'],
  start:['Hope you practiced the last 2%.','No start positions. Full run.','Your king has one attempt.'],
  loss:['Okay. You found the coin route.','That actually hurt. Don’t clip it.','Fair. Let’s see the follow-up.'],
  end:['GG. Send this one to the demon list.','Clean finish. No noclip needed.']
 }
};
const triggers={
 queen:['MY SWING. Bro, we just met.','There goes my whole game plan.','Queen down. Time for the secret way.'],
 castle:['Moving house mid-game is crazy.','Nice castle. Does it have spike insurance?'],
 promotion:['Bro unlocked a new icon mid-match.','That cube really just evolved.'],
 orb:['Leave some orbs for the rest of us.','Clean orb timing. I’ll give you that.'],
 wave:['Nine Circles called. They want that wave back.','Straight into the wave part, huh?'],
 spider:['That spider is NOT sightreadable.','Dash spider jumpscare.'],
 robot:['Robot jumps so high it skipped the tutorial.','Bro brought a double jump to chess.'],
 swing:['The Swing is out already? Main character energy.','You sure you want your queen there?'],
 edge:['A rim jump on purpose? Interesting.','Bro’s playing on the border.'],
 danger:['That clock is giving 99% fail.','You might wanna turn on low detail mode.'],
 opening:['We’re speedrunning theory today?','Book move. Now close the book.'],
 check:['Congregation jumpscare. On my king.','Check? I literally just sat down.','My crown just flashed red. Rude.']
};
export function createVoice(){
 const used=new Set();
 function pick(pool){
  let fresh=pool.filter(s=>!used.has(s));
  if(!fresh.length){for(const s of pool)used.delete(s);fresh=pool}
  const line=fresh[Math.floor(Math.random()*fresh.length)];used.add(line);return line;
 }
 return (g,rating,event,move)=>{
  const voice=voices[g.difficulty]||voices.hard,[low,high]=rivals[g.difficulty].range;
  if(event==='hello'){
   const greetings={
    harder:['No checkpoints. Just the two of us.','The dual starts when both bishops come out.'],
    insane:['Which file are you sending the wave down?','One opening. One attempt. Let’s verify it.'],
    impossible:['Welcome to the Impossible Levels List. Your move.','Frame perfect or mate in two?']
   };
   return pick(greetings[g.difficulty]||voice.start);
  }
  if(event==='end')return pick(voice.end);
  const {piece,captured,orb,from,to,promotion,check,time}=move;
  if(promotion)return pick(triggers.promotion);
  if(captured==='q')return pick(triggers.queen);
  if(check)return pick(triggers.check);
  if(move.pin)return pick(['Bro thinks he pinned my queen. Wait. He did.','My Swing is stuck. Who placed that trigger?']);
  if(orb)return pick(triggers.orb);
  if(piece==='k'&&Math.abs(from.charCodeAt(0)-to.charCodeAt(0))===2)return pick(triggers.castle);
  if(captured)return pick(voice.loss);
  if(time<10000)return pick(triggers.danger);
  if(g.moves.length>1&&Math.random()>.55)return '';
  if(piece==='n'&&'ah'.includes(to[0]))return pick(triggers.edge);
  if(g.moves.length<2&&['e4','e5','d4','d5'].includes(to))return pick(triggers.opening);
  const theme={q:'swing',b:'wave',r:'spider',n:'robot'}[piece];
  if(theme&&Math.random()<.55)return pick(triggers[theme]);
  return pick(rating>=(low+high)/2?voice.high:voice.low);
 };
}
