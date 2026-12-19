import assert from 'node:assert/strict';
import test from 'node:test';
import { ChannelType, Collection } from 'discord.js';
import { syncVerificationPanel } from '../onboarding.js';

test('unrecognized Discord channel types do not block the verification panel',async()=>{
  const guild={members:{me:{}}};
  const channel={name:'verify',id:'verification',type:ChannelType.GuildText,guild,
    permissionsFor:()=>({has:()=>true}), messages:{fetch:async()=>new Collection()},
    send:async payload=>payload};
  guild.channels={fetch:async()=>new Collection([['unknown',null],[channel.id,channel]])};
  const panel=await syncVerificationPanel(guild);
  assert.equal(panel.components[0].toJSON().components[0].custom_id,'gdk:verify');
});
