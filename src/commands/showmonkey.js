import { SlashCommandBuilder } from 'discord.js';
import {
  getRandomMonkey,
  fetchMonkeyImageUrl,
  buildMonkeyEmbed,
} from '../monkeys.js';

export const data = new SlashCommandBuilder()
  .setName('showmonkey')
  .setDescription('Shows a random monkey from a curated list of 100 monkeys!');

export async function execute(interaction) {
  await interaction.deferReply();

  const monkey = getRandomMonkey();
  const imageUrl = await fetchMonkeyImageUrl(monkey);
  const embed = buildMonkeyEmbed(monkey, imageUrl);

  await interaction.editReply({ embeds: [embed] });
}
