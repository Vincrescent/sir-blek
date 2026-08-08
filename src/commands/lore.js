const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const loreData = require('../data/lore');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('lore')
    .setDescription('📜 Sejarah & Lore Dunia RPG Kingdom 3.0: Era Zero Point Genesis.'),

  async execute(interaction) {
    const embed = new EmbedBuilder()
      .setTitle(loreData.world.title)
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(loreData.world.content)
      .setFooter({ text: 'RPG Kingdom 3.0 — The Architect Cycle' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
