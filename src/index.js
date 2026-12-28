import 'dotenv/config';
import http from 'node:http';
import { Client, Events, GatewayIntentBits } from 'discord.js';
import * as showmonkeyCommand from './commands/showmonkey.js';
import { registerCommands } from './deploy-commands.js';
import { monkeys } from './monkeys.js';

const PORT = Number(process.env.PORT) || 3000;
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID;

// Lightweight HTTP server for Railway health checks
const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(
      JSON.stringify({
        status: 'ok',
        monkeysLoaded: monkeys.length,
        botReady: client.isReady(),
      })
    );
    return;
  }

  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not found' }));
});

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Logged in as ${readyClient.user.tag} (${monkeys.length} monkeys loaded).`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  if (interaction.commandName === showmonkeyCommand.data.name) {
    try {
      await showmonkeyCommand.execute(interaction);
    } catch (error) {
      console.error('Error executing /showmonkey:', error);
      const replyPayload = {
        content: 'Oops! Something went wrong while fetching a monkey. Please try again.',
        ephemeral: true,
      };
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(replyPayload).catch(() => {});
      } else {
        await interaction.reply(replyPayload).catch(() => {});
      }
    }
  }
});

async function start() {
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Health check server listening on port ${PORT}`);
  });

  if (!DISCORD_TOKEN) {
    console.warn(
      'DISCORD_TOKEN is not set. Health server is running, but the Discord bot will not connect until DISCORD_TOKEN and DISCORD_CLIENT_ID are configured.'
    );
    return;
  }

  if (DISCORD_CLIENT_ID) {
    try {
      await registerCommands({
        token: DISCORD_TOKEN,
        clientId: DISCORD_CLIENT_ID,
        guildId: process.env.DISCORD_GUILD_ID,
      });
    } catch (error) {
      console.error('Failed to auto-register slash commands on startup:', error);
    }
  } else {
    console.warn('DISCORD_CLIENT_ID is not set; skipping automatic slash command registration.');
  }

  await client.login(DISCORD_TOKEN);
}

start().catch((error) => {
  console.error('Fatal startup error:', error);
  process.exit(1);
});
