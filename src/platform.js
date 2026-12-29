const { SlashCommandBuilder, MessageFlags } = require('discord.js');
const { commands } = require('./commands');
const { chunk } = require('./runtime');

function buildCommands() {
  return commands.map((command) => {
    const builder = new SlashCommandBuilder().setName(command.name).setDescription(command.description);
    for (const a of command.args) {
      builder.addStringOption((o) => o.setName(a.name).setDescription(a.description).setRequired(a.required));
    }
    return builder.toJSON();
  });
}

async function handleInteraction(interaction, dispatch) {
  if (!interaction.isChatInputCommand()) return;
  const command = commands.find((c) => c.name === interaction.commandName);
  if (!command) return;
  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const args = {};
  for (const a of command.args) args[a.name] = interaction.options.getString(a.name) || undefined;
  const [first, ...rest] = chunk(await dispatch(command.name, interaction.user.id, args), 1900);
  const allowedMentions = { parse: [] };
  await interaction.editReply({ content: first, allowedMentions });
  for (const content of rest) {
    await interaction.followUp({ content, allowedMentions, flags: MessageFlags.Ephemeral });
  }
}

async function sendToStaff(client, target, text, config) {
  const recipient = config.staffChannelId
    ? await client.channels.fetch(target)
    : await client.users.fetch(target);
  await recipient.send({ content: text.slice(0, 1900), allowedMentions: { parse: [] } });
}

module.exports = { buildCommands, handleInteraction, sendToStaff };
