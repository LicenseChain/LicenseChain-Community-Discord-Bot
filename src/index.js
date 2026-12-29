const { Client, Events, GatewayIntentBits } = require('discord.js');
const { createRuntime } = require('./runtime');
const { buildCommands, handleInteraction, sendToStaff } = require('./platform');

async function main() {
  const client = new Client({ intents: [GatewayIntentBits.Guilds] });
  const runtime = await createRuntime(['DISCORD_TOKEN'], (target, text, config) => sendToStaff(client, target, text, config));

  client.once(Events.ClientReady, async (ready) => {
    const guildId = String(process.env.DISCORD_GUILD_ID || '').trim();
    const target = guildId ? (await ready.guilds.fetch(guildId)).commands : ready.application.commands;
    await target.set(buildCommands());
    console.log(`Discord bot ${ready.user.tag} is online for app ${runtime.app.name}`);
  });
  client.on(Events.InteractionCreate, (interaction) => {
    handleInteraction(interaction, runtime.dispatch).catch((error) => console.error(error.message));
  });

  const stop = async () => {
    await client.destroy();
    runtime.store.close();
    process.exit(0);
  };
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  await client.login(process.env.DISCORD_TOKEN);
}

main().catch((error) => {
  console.error(`Startup failed: ${error.message}`);
  process.exit(1);
});
