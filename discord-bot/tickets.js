import {
  ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, MessageFlags, PermissionFlagsBits as P, RESTJSONErrorCodes,
} from 'discord.js';
import { isChatMessage } from './chat-activity.js';
import { ServerSetupError } from './server-setup.js';
import {
  cancelCloseId, confirmCloseId, isTicketStaff, openTicketId, roomName, roomTopic,
  setupTicketPanel, ticketOverwrites, updateRoomPanel,
} from './ticket-panel.js';
import { ticketLifetime } from './ticket-store.js';
import { copyScreenshots, editPrefix, formId, readReport, reportPrefix, ticketForm } from './ticket-form.js';

const ephemeral = { flags: MessageFlags.Ephemeral, allowedMentions: { parse: [] } };
const sweepInterval = 10_000;
const creationGrace = 120_000;
const confirmationLifetime = 60_000;
const draftLifetime = 10 * 60_000;
const usePanel = 'Use the current **Open ticket** button in #tickets.';

async function fetchChannel(guild, id) {
  try {
    return await guild.channels.fetch(id, { force: true });
  } catch (error) {
    if (error.code === RESTJSONErrorCodes.UnknownChannel) return null;
    throw error;
  }
}

// Consult Discord before expiry. This also catches replies sent during a restart.
async function lastHumanActivity(channel, since) {
  if (!channel.permissionsFor(channel.guild.members.me)?.has([P.ViewChannel, P.ReadMessageHistory])) {
    throw new ServerSetupError(`I need View Channel and Read Message History in #${channel.name} to check the inactivity timer.`);
  }
  let before;
  for (;;) {
    const page = await channel.messages.fetch({ limit: 100, before, cache: false });
    for (const message of page.values()) {
      if (message.createdTimestamp <= since) return since;
      if (isChatMessage(message)) return message.createdTimestamp;
    }
    if (page.size < 100) return since;
    before = page.lastKey();
  }
}

export class SupportTickets {
  constructor(store, clock = Date.now) {
    this.store = store;
    this.now = clock;
    this.operations = new Map();
    this.drafts = new Map();
    this.nextSetup = 0;
  }

  async start(guild) {
    this.guild = guild;
    this.fullSync = true;
    this.timer ??= setInterval(() => this.tick().catch(reportError), sweepInterval).unref();
    await this.tick();
  }

  // Run only one external mutation at a time on each ticket. SQLite provides
  // the unique reservation and the conditional close across restarts.
  async withTicket(id, action) {
    const previous = this.operations.get(id) ?? Promise.resolve();
    const next = previous.catch(() => {}).then(action);
    this.operations.set(id, next);
    try {
      return await next;
    } finally {
      if (this.operations.get(id) === next) this.operations.delete(id);
    }
  }

  async tick() {
    if (this.running || !this.guild?.available || !this.guild.client.isReady()) return;
    this.running = true;
    try {
      if (!this.entranceReady && this.now() >= this.nextSetup) {
        this.nextSetup = this.now() + 60_000;
        try {
          const entrance = await setupTicketPanel(this.guild, this.store);
          this.entranceReady = true;
          console.log(`Ticket panel ready: ${entrance.url}`);
        } catch (error) { reportError(error); }
      }
      const all = Boolean(this.fullSync);
      this.fullSync = false;
      for (const row of this.store.pending.all(this.guild.id, Number(all), this.now() - ticketLifetime)) {
        await this.withTicket(row.id, () => this.maintain(row.id, all)).catch(reportError);
      }
    } finally {
      this.running = false;
    }
  }

  onMessage(message) {
    if (isChatMessage(message)) this.store.activity.run(message.createdTimestamp, message.channelId, message.createdTimestamp);
  }

  onChannelDelete(channel) {
    this.store.removeChannel.run(channel.id);
    const panel = this.store.panel.get(channel.guild.id);
    if (panel && (channel.id === panel.channel_id || channel.id === panel.category_id)) this.entranceReady = false;
  }

  onMessageDelete(message) {
    const panel = this.store.panel.get(message.guildId);
    if (message.id === panel?.message_id) this.entranceReady = false;
    const ticket = this.store.byChannel.get(message.channelId);
    if (ticket?.message_id === message.id) this.store.displayed.run(null, null, ticket.id);
  }

  showForm(interaction) {
    const { guild, user, customId } = interaction;
    const panel = this.store.panel.get(guild.id);
    const reply = (content) => interaction.reply({ ...ephemeral, content });
    if (user.bot || !panel || interaction.channelId !== panel.channel_id) return reply(usePanel);
    const draft = this.drafts.get(guild.id + ':' + user.id);
    const editing = customId.startsWith(editPrefix);
    if (editing) {
      if (draft?.id !== customId || draft.panel !== panel.message_id || this.now() >= draft.expires) {
        return reply('This draft expired. ' + usePanel);
      }
    } else if (interaction.message?.id !== panel.message_id) return reply(usePanel);
    const previous = this.store.byOwner.get(guild.id, user.id);
    if (previous && !previous.channel_id) return reply('Your ticket is being created. Check back in a moment.');
    if (previous && guild.channels.cache.has(previous.channel_id)) {
      return reply(previous.close_reason ? 'Your ticket is closing. Try again in a moment.' :
        `You already have an open ticket in <#${previous.channel_id}>.`);
    }
    // The modal itself must be the initial response to the button.
    return interaction.showModal(ticketForm(panel, user.id, editing ? draft.report : undefined));
  }

  retryReport(interaction, panel, report, error) {
    const key = interaction.guild.id + ':' + interaction.user.id;
    const id = editPrefix + interaction.id;
    const draft = { id, panel: panel.message_id, report, expires: this.now() + draftLifetime };
    this.drafts.set(key, draft);
    setTimeout(() => {
      if (this.drafts.get(key) === draft) this.drafts.delete(key);
    }, draftLifetime).unref();
    const button = new ButtonBuilder().setCustomId(id).setLabel('Edit report').setStyle(ButtonStyle.Primary);
    return interaction.editReply({
      content: `**Ticket not opened**\n${error}\nYour text is saved for 10 minutes. Reattach any screenshots when you edit.`,
      components: [new ActionRowBuilder().addComponents(button)], allowedMentions: { parse: [] },
    });
  }

  async submit(interaction) {
    await interaction.deferReply(ephemeral);
    const guild = interaction.guild;
    const panel = this.store.panel.get(guild.id);
    const owner = interaction.user.id;
    if (interaction.user.bot || !panel || interaction.channelId !== panel.channel_id ||
        interaction.customId !== formId(panel, owner)) return interaction.editReply(usePanel);
    // A second form may have been submitted, or a channel deleted, while this one was open.
    const previous = this.store.byOwner.get(guild.id, owner);
    if (previous) {
      if (!previous.channel_id) return interaction.editReply('Your ticket is being created. Check back in a moment.');
      const channel = await fetchChannel(guild, previous.channel_id);
      if (channel) return interaction.editReply(previous.close_reason ? 'Your ticket is closing. Try again in a moment.' :
        `You already have an open ticket: <#${channel.id}>.`);
      this.store.remove.run(previous.id);
    }
    const { report, images, error } = readReport(interaction.fields);
    const retry = (reason) => this.retryReport(interaction, panel, report, reason);
    if (error) return retry(error);
    if (images.length && !guild.members.me.permissions.has(P.AttachFiles)) {
      return retry('I need the Attach Files permission to include screenshots. You can submit without images for now.');
    }
    let files;
    try {
      files = await copyScreenshots(images);
    } catch {
      return retry('I couldn’t read a screenshot. Use PNG, JPG, WebP or GIF files up to 8 MB each, or submit without images.');
    }
    const ticket = this.store.reserve.get(guild.id, owner, panel.category_id, this.now(), JSON.stringify(report));
    if (!ticket) {
      const existing = this.store.byOwner.get(guild.id, owner);
      return interaction.editReply(existing?.channel_id ? `Your ticket: <#${existing.channel_id}>.` : 'Your ticket is being created.');
    }
    this.drafts.delete(guild.id + ':' + owner);
    let missingImages = false;
    let pending = false;
    const channel = await this.withTicket(ticket.id, async () => {
      let created;
      try {
        created = await guild.channels.create({
          name: roomName(ticket.id), type: ChannelType.GuildText, parent: panel.category_id, topic: roomTopic(ticket),
          permissionOverwrites: ticketOverwrites(guild, owner), reason: `GDK support ticket #${ticket.id} opened by ${owner}`,
        });
      } catch (error) {
        // A timeout can arrive after Discord created the room. Recover it by its
        // reservation marker before releasing the member's slot.
        if (error.status >= 400 && error.status < 500 && error.status !== 429) this.store.remove.run(ticket.id);
        if (error.code === RESTJSONErrorCodes.UnknownChannel) this.entranceReady = false;
        throw error;
      }
      this.store.attach.run(created.id, ticket.id);
      const row = this.store.byId.get(ticket.id);
      try {
        await this.refresh(created, row, files);
      } catch (error) {
        reportError(error);
        missingImages = files.length > 0;
        // A rejected upload must not hide the report. The regular sweep also
        // retries undelivered summaries after network failures or a restart.
        try { await this.refresh(created, row); }
        catch (retryError) { reportError(retryError); pending = true; }
      }
      return created;
    });
    const status = pending ? 'I saved your report and will retry posting it.' : 'Your report is with the GDK team.';
    const note = missingImages ? ' Please check the ticket and add any missing screenshots there.' : '';
    return interaction.editReply(`🎟️ ${status} Continue in <#${channel.id}>.${note}`);
  }

  async refresh(channel, ticket, files) {
    const message = await updateRoomPanel(channel, ticket, files);
    this.store.displayed.run(message.id, ticket.last_activity, ticket.id);
  }

  async recoverReservation(ticket) {
    if (this.now() - ticket.last_activity < creationGrace) return;
    const channels = await this.guild.channels.fetch();
    const matches = channels.filter((c) => c?.type === ChannelType.GuildText &&
      c.parentId === ticket.category_id && c.topic === roomTopic(ticket) &&
      c.permissionOverwrites.cache.get(this.guild.id)?.deny.has(P.ViewChannel) &&
      c.permissionOverwrites.cache.get(ticket.owner_id)?.allow.has(P.ViewChannel));
    if (matches.size > 1) throw new ServerSetupError(`Multiple channels match support ticket #${ticket.id}. Staff review is required.`);
    if (!matches.size) this.store.remove.run(ticket.id);
    else this.store.attach.run(matches.first().id, ticket.id);
  }

  async maintain(id, fullSync) {
    let ticket = this.store.byId.get(id);
    if (!ticket) return;
    if (!ticket.channel_id) return this.recoverReservation(ticket);
    const due = ticket.last_activity + ticketLifetime <= this.now();
    const channel = fullSync || due || ticket.close_reason
      ? await fetchChannel(this.guild, ticket.channel_id)
      : this.guild.channels.cache.get(ticket.channel_id) ?? await fetchChannel(this.guild, ticket.channel_id);
    if (!channel) { this.store.remove.run(id); return; }
    if (channel.type !== ChannelType.GuildText) throw new ServerSetupError(`Unexpected channel type for ticket #${id}.`);
    if (ticket.close_reason && ticket.close_reason !== 'inactive') return this.deleteRoom(channel, ticket);
    if (ticket.close_reason === 'inactive') this.store.retryExpiry.run(id);
    if (fullSync || due) {
      const latest = await lastHumanActivity(channel, ticket.last_activity);
      this.store.activity.run(latest, channel.id, latest);
      if (this.store.closeIfDue.run(id, this.now() - ticketLifetime).changes) {
        return this.deleteRoom(channel, this.store.byId.get(id));
      }
      ticket = this.store.byId.get(id);
    }
    if (ticket && (fullSync || ticket.displayed_activity !== ticket.last_activity)) await this.refresh(channel, ticket);
  }

  async deleteRoom(channel, ticket) {
    const reason = ticket.close_reason === 'inactive' ? '24 hours without a member or staff reply' : `closed by staff member ${ticket.close_reason}`;
    try {
      await channel.delete(`GDK support ticket #${ticket.id}: ${reason}`);
    } catch (error) {
      if (error.code !== RESTJSONErrorCodes.UnknownChannel) {
        this.store.retryExpiry.run(ticket.id);
        throw error;
      }
    }
    this.store.remove.run(ticket.id);
    console.log(`Support ticket #${ticket.id} closed (${reason}).`);
  }

  async requestClose(interaction) {
    await interaction.deferReply(ephemeral);
    const member = await interaction.guild.members.fetch({ user: interaction.user.id, force: true });
    if (!isTicketStaff(member)) return interaction.editReply('Only moderators and admins can close a ticket.');
    const ticket = this.store.byChannel.get(interaction.channelId);
    if (!ticket) return interaction.editReply('Use this command inside the private ticket you want to close.');
    if (ticket.close_reason) return interaction.editReply('This ticket is already closing.');
    const target = `${ticket.id}:${member.id}:${this.now() + confirmationLifetime}`;
    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId(confirmCloseId + target).setLabel('Close ticket').setStyle(ButtonStyle.Danger),
      new ButtonBuilder().setCustomId(cancelCloseId + target).setLabel('Keep open').setStyle(ButtonStyle.Secondary),
    );
    return interaction.editReply({
      content: `Close **ticket #${ticket.id}** for <@${ticket.owner_id}>? This deletes this channel and its conversation. Confirm within one minute.`,
      components: [row], allowedMentions: { parse: [] },
    });
  }

  async answerClose(interaction) {
    const confirm = interaction.customId.startsWith(confirmCloseId);
    const [id, actor, deadline] = interaction.customId.slice((confirm ? confirmCloseId : cancelCloseId).length).split(':');
    if (actor !== interaction.user.id) return interaction.reply({ ...ephemeral, content: 'This confirmation belongs to another moderator.' });
    await interaction.deferUpdate();
    const finish = (content) => interaction.editReply({ content, components: [], allowedMentions: { parse: [] } });
    if (!Number.isSafeInteger(Number(deadline)) || this.now() >= Number(deadline)) return finish('Confirmation expired. Run the close command again.');
    const member = await interaction.guild.members.fetch({ user: actor, force: true });
    if (!isTicketStaff(member)) return finish('Only moderators and admins can close a ticket.');
    if (!confirm) return finish('Ticket kept open.');
    await this.withTicket(Number(id), async () => {
      const ticket = this.store.byChannel.get(interaction.channelId);
      if (!ticket || ticket.id !== Number(id)) return finish('This ticket is no longer open.');
      if (!this.store.closeByStaff.run(actor, ticket.id).changes) return finish('This ticket is already closing.');
      await finish('Closing this ticket…').catch(reportError);
      try {
        await this.deleteRoom(interaction.channel, { ...ticket, close_reason: actor });
      } catch (error) {
        if (error.status !== 403) throw error;
        this.store.releaseClose.run(ticket.id, actor);
        await finish('I need Manage Channels in this ticket to close it. The ticket is still open.');
      }
    });
  }
}

function reportError(error) {
  console.error('GDK support tickets:', error instanceof ServerSetupError ? error.message : error.code ?? error.message);
}

export async function ticketInteraction(interaction, tickets) {
  if (!tickets) return interaction.reply({ ...ephemeral, content: 'Ticket storage is temporarily unavailable. Try again shortly.' });
  if (interaction.isModalSubmit()) {
    if (interaction.customId.startsWith(reportPrefix)) return tickets.submit(interaction);
    return interaction.reply({ ...ephemeral, content: usePanel });
  }
  if (interaction.customId === openTicketId || interaction.customId.startsWith(editPrefix)) return tickets.showForm(interaction);
  if (interaction.customId.startsWith(confirmCloseId) || interaction.customId.startsWith(cancelCloseId)) return tickets.answerClose(interaction);
}
