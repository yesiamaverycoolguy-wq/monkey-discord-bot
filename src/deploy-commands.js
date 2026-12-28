import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { pathToFileURL } from 'node:url';
import * as showmonkeyCommand from './commands/showmonkey.js';

const commands = [showmonkeyCommand.data.toJSON()];

export async function registerCommands({
  token = process.env.DISCORD_TOKEN,
  clientId = process.env.DISCORD_CLIENT_ID,
  guildId = process.env.DISCORD_GUILD_ID,
} = {}) {
  if (!token || !clientId) {
    throw new Error('DISCORD_TOKEN and DISCORD_CLIENT_ID are required to register slash commands.');
  }

  const rest = new REST({ version: '10' }).setToken(token);

  if (guildId) {
    await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
      body: commands,
    });
    console.log(`Registered ${commands.length} guild slash command(s) for guild ${guildId}.`);
  } else {
    await rest.put(Routes.applicationCommands(clientId), {
      body: commands,
    });
    console.log(`Registered ${commands.length} global slash command(s).`);
  }
}

const isDirectRun =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;

if (isDirectRun) {
  registerCommands().catch((error) => {
    console.error('Failed to register slash commands:', error);
    process.exit(1);
  });
}
