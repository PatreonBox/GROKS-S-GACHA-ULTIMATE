export const frames=[
 ['ice','Frostbite'],['fire','Solar flare'],['poison','Venom'],['shadow','Nightfall'],['lava','Magma core'],['bonus','Royal prism']
];
export const frameGems=500,frameKeys=20,bannerGems=1500;

export const iconGems=500;
export const clanIcons=[
 ['shield','Star shield','/community-art/shield.webp'],
 ['trophy','Silver cup','/arcade-art/room/GJ_trophyIcon.png'],
 ['weekly','Weekly crown','/arcade-art/room/gj_weeklyCrown.png'],
 ['daily','Daily crown','/arcade-art/room/gj_dailyCrown.png'],
 ['event','Event crown','/arcade-art/room/gj_eventCrown.png'],
 ['key','Vault key','/arcade-art/room/GJ_bigKey.png'],
 ['hammer','Builder','/arcade-art/collectibles/GJ_hammerIcon_001.png'],
 ['star','Gold cup','/arcade-art/room/GJ_featuredIcon.png'],
 ['gem','Diamond','/arcade-art/collectibles/GJ_bigDiamond_001.png'],
 ['coin','Secret coin','/arcade-art/custom/secretCoin_01.png'],
 ['guard','Guardian','/interface-art/arena/shield-badge.webp'],
 ['magic','Magic','/arcade-art/custom/GJ_sMagicIcon.png']
];
export const clanIcon=id=>(clanIcons.find(([key])=>key===id)||clanIcons[0])[2];
