const { SlashCommandBuilder, AttachmentBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const { generateProfileCard } = require('../utils/profileCard');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('🎴 Lihat Kartu Profil System HUD Karakter Anda (RPG Kingdom 3.0).')
    .addUserOption(opt => opt.setName('user').setDescription('Target player yang ingin dilihat').setRequired(false)),

  async execute(interaction) {
    const targetUser = interaction.options ? (interaction.options.getUser('user') || interaction.user) : (interaction.mentions ? (interaction.mentions.users.first() || interaction.user) : interaction.user);
    const userId = targetUser.id;

    let stats = dbHandler.getUserStatsWithEquipment(userId);

    if (!stats) {
      if (userId === interaction.user.id) {
        // Auto register mortal starter if profile requested
        stats = dbHandler.createUser(userId, targetUser.username, 'warrior');
        stats = dbHandler.getUserStatsWithEquipment(userId);
      } else {
        const replyObj = { content: '❌ Pemain tersebut belum terdaftar di RPG Kingdom 3.0.', ephemeral: true };
        return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
      }
    }

    try {
      const avatarUrl = targetUser.displayAvatarURL ? targetUser.displayAvatarURL({ extension: 'png', size: 256 }) : null;
      const cardBuffer = await generateProfileCard(stats, avatarUrl);
      const attachment = new AttachmentBuilder(cardBuffer, { name: 'profile-hud.png' });

      const replyObj = {
        content: `⚔️ **KARTU PROFIL GUILD PAHLAWAN KERAJAAN — ${stats.username.toUpperCase()}**`,
        files: [attachment]
      };

      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    } catch (error) {
      console.error('Error saat membuat kartu profil:', error);
      const embedBuilder = require('../utils/embedBuilder');
      const textEmbed = embedBuilder.createProfileEmbed(stats, targetUser.displayAvatarURL ? targetUser.displayAvatarURL() : null);
      return interaction.reply ? interaction.reply({ embeds: [textEmbed] }) : interaction.channel.send({ embeds: [textEmbed] });
    }
  }
};
