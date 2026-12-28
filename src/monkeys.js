import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { EmbedBuilder } from 'discord.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const monkeys = JSON.parse(
  readFileSync(join(__dirname, 'data', 'monkeys.json'), 'utf8')
);

const imageCache = new Map();

/**
 * Pick a random monkey from the pre-determined list of 100 monkeys.
 */
export function getRandomMonkey(rng = Math.random) {
  const index = Math.floor(rng() * monkeys.length);
  return monkeys[index];
}

/**
 * Build the Wikipedia article URL for a monkey.
 */
export function getWikiUrl(monkey) {
  return `https://en.wikipedia.org/wiki/${monkey.wikiTitle}`;
}

/**
 * Fetch a real photo for the monkey from Wikipedia's REST summary API,
 * caching results in memory so repeated lookups are instant.
 */
export async function fetchMonkeyImageUrl(monkey) {
  if (imageCache.has(monkey.id)) {
    return imageCache.get(monkey.id);
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://en.wikipedia.org/api/rest_v1/page/summary/${monkey.wikiTitle}`,
      {
        headers: {
          'User-Agent': 'MonkeyDiscordBot/1.0 (https://github.com/yesiamaverycoolguy-wq/monkey-discord-bot)',
          Accept: 'application/json',
        },
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    const url = data?.originalimage?.source || data?.thumbnail?.source || null;
    if (url) {
      imageCache.set(monkey.id, url);
    }
    return url;
  } catch {
    return null;
  }
}

/**
 * Create a Discord embed for the selected monkey.
 */
export function buildMonkeyEmbed(monkey, imageUrl = null) {
  const embed = new EmbedBuilder()
    .setColor(0xf59e0b)
    .setTitle(`🐒 ${monkey.name}`)
    .setURL(getWikiUrl(monkey))
    .setDescription(monkey.fact)
    .addFields(
      { name: 'Scientific Name', value: `*${monkey.scientificName}*`, inline: true },
      { name: 'Native Region', value: monkey.region, inline: true }
    )
    .setFooter({ text: `Monkey #${monkey.id} of ${monkeys.length}` })
    .setTimestamp();

  if (imageUrl) {
    embed.setImage(imageUrl);
  }

  return embed;
}
