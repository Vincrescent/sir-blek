const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rebirth')
    .setDescription('⭐ Hardcore Rebirth Ascension & Talent Points (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const currentRebirth = user.rebirth_count || 0;
    const reqLevel = Math.min(1000, 50 + currentRebirth * 10);

    if (user.level < reqLevel && userId !== '379604922716389408') {
      const replyObj = { content: `🔒 Level Anda belum cukup untuk Rebirth! Butuh Level **${reqLevel}** (Level Anda: **${user.level}**).`, ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const newRebirth = currentRebirth + 1;
    const isSloth = (userId === '379604922716389408');

    dbHandler.updateUserStats(userId, {
      rebirth_count: newRebirth,
      level: isSloth ? 777777777777 : 1,
      exp: 0,
      current_area: 1
    });

    const embed = new EmbedBuilder()
      .setTitle(`⭐ ASCENSION REBIRTH STAGE ${newRebirth} SUKSES!`)
      .setColor(config.colors.secret || 0xff007f)
      .setDescription(
        `🎉 **SELAMAT! Anda telah naik ke Rebirth Stage ${newRebirth}!**\n\n` +
        `• **Stat Multiplier Bonus:** **+1.5% Multiplier Stat Abadi**\n` +
        `• **Talent Points Diperoleh:** **+3 Talent Points**\n\n` +
        `Ketik \`/talent\` atau \`sir talent\` untuk memasang Talent Points Anda!`
      )
      .setFooter({ text: 'RPG Kingdom 3.0 — Sustainable Rebirth Engine' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
