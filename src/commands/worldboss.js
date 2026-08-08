const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('wb')
    .setDescription('🐉 Serang World Boss Server Primordial Chaos Leviathan (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const userStats = dbHandler.getUserStatsWithEquipment(userId);

    if (!userStats) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const isGodUser = ['379604922716389408', '537185634742304768', '662864068750606346'].includes(userId);
    const damageDealt = isGodUser ? 1000000000000000 : Math.floor((userStats.totalAttack || 20) * 150);

    const goldReward = isGodUser ? 50000000 : 50000;
    const gemReward = isGodUser ? 50000 : 500;

    dbHandler.addExpAndGold(userId, 50000, goldReward, gemReward);

    const embed = new EmbedBuilder()
      .setTitle('🐉 SERANGAN WORLD BOSS SERVER RAID')
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(
        `💥 **TEBASAN CRITICAL PADA PRIMORDIAL CHAOS LEVIATHAN!**\n\n` +
        `⚔️ **Total Damage Diberikan:** **${damageDealt.toLocaleString()} Damage**\n` +
        `🎁 **Hadiah Serangan:** 🪙 **+${goldReward.toLocaleString()} Gold** & 💎 **+${gemReward.toLocaleString()} Gems**\n\n` +
        `_World Boss di-reset otomatis setiap jam!_`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Server Raid System' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
