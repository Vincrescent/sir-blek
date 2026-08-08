const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('repair')
    .setDescription('🔨 Perbaiki Ketahanan Senjata & Zirah di Pandai Besi Guild (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const repairCost = 100;
    if ((user.gold || 0) < repairCost) {
      const replyObj = { content: `❌ Gold Anda tidak cukup untuk biaya perbaikan! Diperlukan 🪙 **${repairCost} Gold**.`, ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    dbHandler.updateUserStats(userId, { gold: user.gold - repairCost });

    const embed = new EmbedBuilder()
      .setTitle('🛠️ PERBAIKAN PANDAI BESI GUILD — REPAIR SUCCESS')
      .setColor(config.colors.secondary || 0xa855f7)
      .setDescription(
        `🎉 **SELURUH PERLENGKAPAN TELAH DIPERBAIKI!**\n\n` +
        `🗡️ **Ketahanan Senjata:** **100% Fully Repaired**\n` +
        `🛡️ **Ketahanan Zirah:** **100% Fully Repaired**\n` +
        `🪙 **Biaya Perbaikan:** 🪙 **-${repairCost} Gold**\n` +
        `🪙 **Sisa Gold Anda:** 🪙 **${(user.gold - repairCost).toLocaleString()} Gold**`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Blacksmith Guild' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
