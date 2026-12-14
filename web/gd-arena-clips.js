// Audio sprite offsets and lengths in seconds. The IDs come from the GD SFX library.
export const gdArenaCore={
 click:[0.0500,0.1325], // GD SFX 474
 bounce:[0.2325,0.4000], // GD SFX 6769
 groan:[0.6825,1.2600], // GD SFX 4538
 jump:[1.9925,0.3600], // GD SFX 4328
 coinPop:[2.4025,0.5400], // GD SFX 520
 stone:[2.9925,1.2000], // GD SFX 537
 fireCall:[4.2425,1.8360], // GD SFX 4451
 air:[6.1285,0.8500], // GD SFX 3116
 notification:[7.0285,0.9200], // GD SFX 566
 debris:[7.9985,1.0400], // GD SFX 4290
 lock:[9.0885,0.4900], // GD SFX 1072
 splash:[9.6285,0.6000], // GD SFX 1992
 plasma:[10.2785,0.5900], // GD SFX 20117
 spark:[10.9185,0.3472], // GD SFX 6340
 portalPop:[11.3157,0.4134], // GD SFX 23311
 mechanism:[11.7791,0.8500], // GD SFX 4846
 ledge:[12.6791,0.2846], // GD SFX 458
 gate:[13.0137,1.0299], // GD SFX 1313
 metal:[14.0936,0.4700], // GD SFX 872
 saw:[14.6136,0.4815], // GD SFX 2099
 bell:[15.1451,0.8200], // GD SFX 2853
 switch:[16.0151,0.2437], // GD SFX 2338
};
export const gdArenaElements={
 chain:[0.0500,0.8900], // GD SFX 1032
 bubbles:[0.9900,0.6700], // GD SFX 2782
 fireRush:[1.7100,0.9200], // GD SFX 1611
 glass:[2.6800,0.8400], // GD SFX 2032
 crystal:[3.5700,0.8200], // GD SFX 6337
 iceCast:[4.4400,1.0800], // GD SFX 7761
 iceBreak:[5.5700,1.1000], // GD SFX 20797
 surf:[6.7200,1.2300], // GD SFX 20602
 beam:[8.0000,0.8500], // GD SFX 14934
 rewind:[8.9000,1.1200], // GD SFX 24241
 glitch:[10.0700,0.6600], // GD SFX 24180
 portal:[10.7800,1.0300], // GD SFX 23301
 slam:[11.8600,0.7600], // GD SFX 4292
 subDrop:[12.6700,1.2200], // GD SFX 6261
 cluck:[13.9400,0.5045], // GD SFX 3533
 error:[14.4945,0.3461], // GD SFX 13011
 scan:[14.8906,0.5400], // GD SFX 2299
 electric:[15.4806,0.8500], // GD SFX 7630
 drum:[16.3806,0.8400], // GD SFX 9465
 roar:[17.2706,1.1100], // GD SFX 783
 demonLine:[18.4306,1.8800], // GD SFX 5107
 cheer:[20.3606,0.8700], // GD SFX 6897
 victory:[21.2806,1.1000], // GD SFX 5300
 boom:[22.4306,1.0100], // GD SFX 1740
 waveCharge:[23.4906,0.6196], // GD SFX 23310
 mineral:[24.1602,0.8700], // GD SFX 22870
 waterTerror:[25.0802,1.3800], // GD SFX 16440
 warmZap:[26.5102,0.5200], // GD SFX 5585
 eerie:[27.0802,0.6100], // GD SFX 16286
};
// Game soundtrack excerpts. Amethyst uses Waterflame’s Ricochet Love (Newgrounds 233860).
export const gdArenaStings={
 stalemate:[0.0500,1.4200],
 tidal:[1.5200,1.4700],
 blast:[3.0400,1.3200],
 killstealer:[4.4100,1.4800],
 baseAfterBase:[5.9400,1.3300],
 menace:[7.3200,1.3800],
 amethyst:[8.7500,1.4300],
};
export const gdBloopCues={
 bloopPing:[0.0500,0.8000], // GD SFX 24331
 bloopCall:[0.9000,1.3400], // GD SFX 16435
 bloopBite:[2.2900,0.8800], // GD SFX 16493
 bloopDepth:[3.2200,1.1500], // GD SFX 17849
};
export const gdShieldCues={
 shieldEquip:[.05,.679], // Plate Equip Light Shield, GD SFX 11346
 shieldDeflect:[.80,.746], // Shield Metal Deflect, GD SFX 1464
};
// Trimmed and level-matched from the Geometry Dash SFX library.
const fastWhoosh=[0.050,0.400]; // GD SFX 19241 · Fast Whoosh With Swish Element 01
export const gdArenaPhysical={
 cutAir:fastWhoosh,
 railPass:[0.520,0.720], // GD SFX 20777 · Bullet Whiz-by Short 01
 beamCut:fastWhoosh,
 steelSnap:[2.310,0.540], // GD SFX 3313 · Metallic Handling Slam 01
 coldMetal:[2.920,0.530], // GD SFX 10696 · Metallic Impact 03
 hardStop:[3.520,0.800], // GD SFX 4293 · Rock Impact 01B
 switchDry:[4.390,0.500], // GD SFX 3135 · Soft Metal Clicks 02
 softRelay:[4.960,0.420], // GD SFX 19201 · Small Whoosh Circular Motion 01
 warmCharge:[5.450,1.000], // GD SFX 10740 · Futuristic Energy Loop 01
 undertow:[6.520,1.450], // GD SFX 10730 · Coastal Diving Ambience Loop 01
 shoreRoll:[8.040,1.360], // GD SFX 20603 · Water Splash 02
 waterSlap:[9.470,0.610], // GD SFX 18422 · Water Impact A 07
 deepWater:[10.150,1.300], // GD SFX 10734 · Depth Charge Explosion 01
 glassShear:[11.520,0.310], // GD SFX 10643 · Glass Tap 01
 phaseGlitch:[11.900,0.700], // GD SFX 5397 · Distorted Bit Crush Noise 01
 jetThrust:[12.670,0.980], // GD SFX 10741 · Futuristic Engine Loop 01
 emberRush:[13.720,0.730], // GD SFX 6332 · Flame 01
 resonantHit:[14.520,0.740], // GD SFX 8183 · Reverb Impact 03
 heavySwing:[15.330,0.590], // GD SFX 19179 · Metallic Heavy Deep 01
 gateSlide:[15.990,1.000], // GD SFX 10676 · Large Sliding Hatch Close 01
};

// Offsets and lengths in kingdom-battle.mp3, followed by source item IDs.
export const kingdomBattleClips={
 retryTape:[0.1000,1.4600], // 210694555
 trapChomp:[1.6600,1.5312], // 80774876
 doorSlam:[3.2912,1.3500], // 51865813
 voidPull:[4.7412,1.6969], // 11062463
 geodeShatter:[6.5382,1.1200], // 196816768
 fireWall:[7.7582,1.9900], // 288997502
 airFlyby:[9.8482,1.3000], // 126766494
 orbitBounce:[11.2482,1.1200], // 224174677
 arcticBreak:[12.4682,0.9800], // 90866873
 nullGlitch:[13.5482,0.8800], // 200781471
 sonarPing:[14.5282,1.2500], // 10885343
 bloopRoar:[15.8782,2.1943], // 264505089
 stageClear:[18.1724,2.5000], // 317028101
 bossWin:[20.7724,3.7000], // 78755214
 battleBonus:[24.5724,2.0000], // 66555725
 gameOver:[26.6724,1.3700], // 250101713
};
