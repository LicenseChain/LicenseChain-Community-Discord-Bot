const test = require('node:test');
const assert = require('node:assert/strict');
const { buildCommands, handleInteraction } = require('../src/platform');

test('builds every slash command', () => {
  const names = buildCommands().map((c) => c.name);
  assert.ok(names.includes('validate') && names.includes('revoke'));
});

test('replies privately with the dispatched result', async () => {
  let reply;
  const interaction = {
    isChatInputCommand: () => true,
    commandName: 'validate',
    user: { id: 'u1' },
    options: { getString: () => 'LC-KEY' },
    deferReply: async () => {},
    editReply: async (r) => { reply = r; },
  };
  await handleInteraction(interaction, async (name, user, args) => `${name}:${user}:${args.key}`);
  assert.equal(reply.content, 'validate:u1:LC-KEY');
});
