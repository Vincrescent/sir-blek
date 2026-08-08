const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('quest')
    .setDescription('📋 Papan Misi Harian Kerajaan (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const embed = new EmbedBuilder()
      .setTitle('📋 PAPAN MISI HARIAN KERAJAAN')
      .setColor(config.colors.primary || 0x38bdf8)
      .setDescription(
        `• ⚔️ **Misi 1: Berburu 5 Monster** (\`sir hunt\`)\n  Hadiah: 🪙 **+10.000 Gold**\n\n` +
        `• 👑 **Misi 2: Basmi 1 Boss Area** (\`sir boss\`)\n  Hadiah: 💎 **+100 Gems**\n\n` +
        `• 🎰 **Misi 3: Putar 1x Gacha E.G.O** (\`sir gacha\`)\n  Hadiah: 💎 **+50 Gems**`
      );

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
