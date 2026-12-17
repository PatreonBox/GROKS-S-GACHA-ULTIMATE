import {
  ComponentType, FileUploadBuilder, LabelBuilder, ModalBuilder, StringSelectMenuBuilder,
  TextInputBuilder, TextInputStyle,
} from 'discord.js';

export const reportPrefix = 'gdk:ticket:report:';
export const editPrefix = 'gdk:ticket:edit:';
export const topics = [
  { value: 'bug', label: 'Game bug', emoji: '🐛', description: 'Loading, battles, chests or other gameplay issues', color: 0x4399ff },
  { value: 'rewards', label: 'Missing items or rewards', emoji: '🎁', description: 'Keys, cards, currencies or a purchase', color: 0xf2ad32 },
  { value: 'account', label: 'Account help', emoji: '🔑', description: 'Signing in, linking Discord or lost progress', color: 0x9a80fa },
  { value: 'report', label: 'Report a member', emoji: '🛡️', description: 'Cheating, harassment or a rule violation', color: 0xee626c },
  { value: 'discord', label: 'Discord help', emoji: '💬', description: 'Verification, roles or server access', color: 0x7487ff },
  { value: 'other', label: 'Something else', emoji: '🎟️', description: 'Any other question for the GDK team', color: 0x24b7b0 },
];
const maxImages = 3;
const maxBytes = 8 * 1024 * 1024;
const extensions = ['.png', '.jpg', '.jpeg', '.webp', '.gif'];
const titleLength = [5, 96];
const descriptionLength = [20, 1600];

export function formId(panel, userId) {
  return reportPrefix + panel.message_id + ':' + userId;
}

function textBox(id, style, [min, max], placeholder, value) {
  const field = new TextInputBuilder().setCustomId(id).setStyle(style).setPlaceholder(placeholder)
    .setRequired(true).setMinLength(min).setMaxLength(max);
  if (value) field.setValue(value.slice(0, max));
  return field;
}

export function ticketForm(panel, userId, draft = {}) {
  const menu = new StringSelectMenuBuilder().setCustomId('topic').setPlaceholder('Choose a topic')
    .setRequired(true).setMinValues(1).setMaxValues(1)
    .addOptions(topics.map(({ value, label, emoji, description }) =>
      ({ value, label, emoji, description, default: draft.topic === value })));
  return new ModalBuilder().setCustomId(formId(panel, userId)).setTitle('GDKingdom • Private support')
    .addLabelComponents(
      new LabelBuilder().setLabel('Topic').setStringSelectMenuComponent(menu),
      new LabelBuilder().setLabel('Ticket title').setTextInputComponent(textBox(
        'title', TextInputStyle.Short, titleLength, 'Example — My weekly quest keys are missing', draft.title)),
      new LabelBuilder().setLabel('What happened?')
        .setDescription('Include your GDK name if relevant. Never share passwords, login codes or payment details.')
        .setTextInputComponent(textBox('description', TextInputStyle.Paragraph, descriptionLength,
          'What did you do, when did it happen and what went wrong? Give at least 20 characters.', draft.description)),
      new LabelBuilder().setLabel('Screenshots (optional)')
        .setDescription('Up to 3 PNG, JPG, WebP or GIF images, 8 MB each. Hide private information first.')
        .setFileUploadComponent(new FileUploadBuilder().setCustomId('images').setRequired(false)
          .setMinValues(0).setMaxValues(maxImages).setFileTypes(...extensions)),
    );
}

// Ignore invisible padding without imposing an English word count.
function clean(value) {
  return String(value ?? '').replace(/[\p{Default_Ignorable_Code_Point}\p{Cf}]/gu, '')
    .replace(/[^\S\n]+/gu, ' ').replace(/\n{3,}/g, '\n\n').trim();
}

function hasDetail(text, [min, max]) {
  if (text.length < min || text.length > max) return false;
  const letters = text.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  return letters.length >= Math.ceil(min / 2) && new Set(letters).size >= 3 &&
    !/^(.{1,12})\1+$/u.test(letters) && !/^(?:help|please|pls|idk|test|asdf|hello|hi)+$/.test(letters);
}

export function readReport(fields) {
  const get = (id, type) => fields.fields.get(id)?.type === type ? fields.getField(id) : undefined;
  const choices = get('topic', ComponentType.StringSelect)?.values ?? [];
  const topic = choices.length === 1 ? choices[0] : undefined;
  const title = clean(get('title', ComponentType.TextInput)?.value).replace(/\n+/g, ' ');
  const description = clean(get('description', ComponentType.TextInput)?.value);
  const report = { topic, title, description };
  if (!topics.some((item) => item.value === topic)) return { report, error: 'Choose the topic that best matches your issue.' };
  if (!hasDetail(title, titleLength)) return { report, error: 'Give your ticket a specific title of 5–96 characters, such as “Missing weekly quest keys”.' };
  if (!hasDetail(description, descriptionLength) || title.toLowerCase() === description.toLowerCase()) {
    return { report, error: 'Describe what happened in 20–1,600 characters. Include what you tried and what you saw.' };
  }
  const upload = get('images', ComponentType.FileUpload);
  const images = upload ? [...(fields.getUploadedFiles('images')?.values() ?? [])] : [];
  if (images.length > maxImages || images.length !== (upload?.values?.length ?? 0)) {
    return { report, error: 'Please reattach up to 3 screenshots or submit without images.' };
  }
  return { report, images };
}

function imageType(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex'))) return 'png';
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (/^GIF8[79]a$/.test(bytes.toString('latin1', 0, 6))) return 'gif';
  if (bytes.toString('latin1', 0, 4) === 'RIFF' && bytes.toString('latin1', 8, 12) === 'WEBP') return 'webp';
}

// Discord's modal files are temporary. Copy only resolved Discord images into
// the private room, using safe names. Never save the CDN URLs to the database.
export async function copyScreenshots(images) {
  const files = [];
  for (const image of images) {
    const url = URL.parse(image.url);
    if (url?.origin !== 'https://cdn.discordapp.com' || url.username || url.password ||
        !/^\/(ephemeral-)?attachments\/\d+\/\d+\//.test(url.pathname) || url.pathname.split('/')[3] !== image.id ||
        !Number.isSafeInteger(image.size) || image.size < 1 || image.size > maxBytes ||
        !extensions.some((ext) => image.name?.toLowerCase().endsWith(ext))) {
      throw new Error('Invalid screenshot');
    }
    const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(12_000) });
    if (!response.ok || !response.body) throw new Error('Screenshot unavailable');
    const attachment = Buffer.alloc(image.size);
    let offset = 0;
    for await (const chunk of response.body) {
      attachment.set(chunk, offset);
      offset += chunk.length;
    }
    const type = imageType(attachment);
    if (offset !== image.size || !type || (image.contentType && image.contentType !== 'image/' + (type === 'jpg' ? 'jpeg' : type))) {
      throw new Error('Invalid screenshot data');
    }
    files.push({ attachment, name: 'screenshot-' + (files.length + 1) + '.' + type });
  }
  return files;
}
