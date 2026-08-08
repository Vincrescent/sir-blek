const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('talent')
    .setDescription('🌿 Talent Tree Passive Skills (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const embed = new EmbedBuilder()
      .setTitle('🌿 TALENT TREE PASSIVE SKILLS')
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        `⭐ **Rebirth Stage:** Stage ${user.rebirth_count || 0}\n` +
        `🌿 **Talent Points:** ${(user.rebirth_count || 0) * 3} Points Available\n\n` +
        `• ⚔️ **War Mastery:** +1% ATK / Point\n` +
        `• 🛡️ **Aegis Protection:** +1% DEF / Point\n` +
        `• 🪙 **Fortune Luck:** +2% Gold & EXP / Point`
      );

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
