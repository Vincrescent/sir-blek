const { SlashCommandBuilder } = require('discord.js');
const combatEngine = require('../utils/combatEngine');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('hunt')
    .setDescription('⚔️ Berburu Monster dengan Tombol Interaktif Skill, Stagger & Bleed Combat.'),

  async execute(interaction) {
    return combatEngine.startCombat(interaction, false);
  }
};
