const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('daily')
    .setDescription('🎁 Klaim Hadiah Harian Gold, Gems, & Crimson Coin (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const todayStr = new Date().toISOString().split('T')[0];
    if (user.last_daily === todayStr) {
      const replyObj = { content: '⌛ Anda sudah mengklaim hadiah harian hari ini! Silakan kembali besok.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const isGodUser = ['379604922716389408', '537185634742304768', '662864068750606346'].includes(userId);
    const goldBonus = isGodUser ? 1000000000 : 50000;
    const gemBonus = isGodUser ? 100000 : 500;
    const coinBonus = isGodUser ? 10000 : 100;

    dbHandler.updateUserStats(userId, {
      gold: (user.gold || 0) + goldBonus,
      gems: (user.gems || 0) + gemBonus,
      crimson_coin: (user.crimson_coin || 0) + coinBonus,
      last_daily: todayStr
    });

    const embed = new EmbedBuilder()
      .setTitle('🎁 HADIAH HARIAN RPG KINGDOM 3.0 DIKLAIM!')
      .setColor(config.colors.success || 0x22c55e)
      .setDescription(
        `🎉 Selamat **${user.username}**! Anda mendapatkan klaim harian:\n\n` +
        `• 🪙 **+${goldBonus.toLocaleString()} Gold**\n` +
        `• 💎 **+${gemBonus.toLocaleString()} Gems**\n` +
        `• 🪙 **+${coinBonus.toLocaleString()} Crimson Coin**\n\n` +
        `Ketik \`/gacha\` atau \`sir gacha\` untuk menggunakan Gem pada ekstraksi E.G.O!`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Daily Rewards Engine' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
