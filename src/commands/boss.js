const { SlashCommandBuilder } = require('discord.js');
const combatEngine = require('../utils/combatEngine');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('boss')
    .setDescription('👑 Tantang Boss Area/Lantai saat ini dengan Tombol Interaktif Skill & Stagger Combat.'),

  async execute(interaction) {
    return combatEngine.startCombat(interaction, true);
  }
};
