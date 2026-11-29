// Clip starts and lengths, in seconds, in /campaign-sfx/reactions.mp3.
export const combatReactionClips={
 rage:[0.050,0.890],
 retry:[1.026,3.680],
 countdown:[4.792,1.850],
 slash:[6.728,0.850],
 spellCast:[7.664,1.670],
 spellImpact:[9.420,1.530],
 punch:[11.036,0.550],
 heavyPunch:[11.672,0.890],
 punchImpact:[12.648,0.600],
 block:[13.334,0.570],
 // These slices share the countdown recording and follow the on-screen numbers.
 countdown3:[4.792,0.250],
 countdown2:[5.572,0.250],
 countdown1:[6.352,0.250],
};

const spellArts=new Set(['crystal','eye','pulse','portal','abyss','echo','halo','prism','orb','chalk']);
export const isCombatSpell=art=>spellArts.has(art);
