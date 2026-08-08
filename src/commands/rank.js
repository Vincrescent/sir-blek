const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const dbHandler = require('../database/db');
const config = require('../config');

const rankRequirements = {
  F: { name: 'Rank F (Novice)', reqExp: 0, reqQuests: 0, minAreaReq: 1, maxAreaUnlocked: 20 },
  E: { name: 'Rank E (Apprentice)', reqExp: 100, reqQuests: 5, minAreaReq: 21, maxAreaUnlocked: 30 },
  D: { name: 'Rank D (Scout)', reqExp: 300, reqQuests: 15, minAreaReq: 31, maxAreaUnlocked: 44 },
  C: { name: 'Rank C (Veteran)', reqExp: 800, reqQuests: 30, minAreaReq: 45, maxAreaUnlocked: 59 },
  B: { name: 'Rank B (Elite)', reqExp: 2000, reqQuests: 60, minAreaReq: 60, maxAreaUnlocked: 74 },
  A: { name: 'Rank A (Master)', reqExp: 5000, reqQuests: 100, minAreaReq: 75, maxAreaUnlocked: 89 },
  S: { name: 'Rank S (Supreme Slayer)', reqExp: 12000, reqQuests: 200, minAreaReq: 90, maxAreaUnlocked: 100 }
};

module.exports = {
  data: new SlashCommandBuilder()
    .setName('rank')
    .setDescription('🛡️ Cek Status & Promosi Adventurer Rank Pahlawan (F ➔ S) (RPG Kingdom 3.0).'),

  async execute(interaction) {
    const userId = interaction.user ? interaction.user.id : (interaction.author ? interaction.author.id : null);
    const user = dbHandler.getUser(userId);

    if (!user) {
      const replyObj = { content: '❌ Anda belum mendaftar! Gunakan `/start` terlebih dahulu.', ephemeral: true };
      return interaction.reply ? interaction.reply(replyObj) : interaction.channel.send(replyObj);
    }

    const currentRankKey = user.adventurer_rank || 'F';
    const currentGuildExp = user.guild_exp || 0;
    const questsDone = user.quests_completed || 0;

    const ranksOrder = ['F', 'E', 'D', 'C', 'B', 'A', 'S'];
    const currentIndex = ranksOrder.indexOf(currentRankKey);
    const nextRankKey = ranksOrder[currentIndex + 1];

    let promotionText = '🏆 Anda telah mencapai **RANK S (SUPREME SLAYER)** puncak tertinggi Adventurer Guild!';
    let canPromote = false;

    if (nextRankKey) {
      const nextReq = rankRequirements[nextRankKey];
      canPromote = (currentGuildExp >= nextReq.reqExp && questsDone >= nextReq.reqQuests);

      if (canPromote) {
        // Auto promote!
        dbHandler.updateUserStats(userId, { adventurer_rank: nextRankKey });
        promotionText = `🎉 **PROMOSI RANK BERHASIL!** Anda kini resmi menjadi **${nextReq.name}**!\nArea Akses Baru: **Area ${nextReq.minAreaReq} s/d ${nextReq.maxAreaUnlocked}**!`;
      } else {
        promotionText =
          `🎯 **SYARAT PROMOSI RANK BERIKUTNYA (${nextReq.name}):**\n` +
          `• ⚔️ **Guild EXP:** ${currentGuildExp.toLocaleString()} / ${nextReq.reqExp.toLocaleString()}\n` +
          `• 📋 **Misi Selesai:** ${questsDone.toLocaleString()} / ${nextReq.reqQuests.toLocaleString()}\n` +
          `• 🔓 **Akses Area Baru:** Area ${nextReq.minAreaReq} s/d ${nextReq.maxAreaUnlocked}`;
      }
    }

    const activeRankObj = rankRequirements[currentRankKey] || rankRequirements.F;

    const embed = new EmbedBuilder()
      .setTitle(`🛡️ ADVENTURER GUILD RANK — ${user.username}`)
      .setColor(config.colors.secondary || 0xa855f7)
      .setDescription(
        `👑 **RANK SAAT INI:** **${activeRankObj.name.toUpperCase()}**\n` +
        `⚔️ **Total Guild EXP:** **${currentGuildExp.toLocaleString()} EXP**\n` +
        `📋 **Total Turn-In Misi:** **${questsDone.toLocaleString()} Misi**\n` +
        `🏰 **Maksimal Akses Area:** **Area ${activeRankObj.maxAreaUnlocked}**\n\n` +
        `------------------------------------------\n` +
        `${promotionText}`
      )
      .setFooter({ text: 'Lakukan /turnin dan /sell di Guild Counter untuk mengumpulkan Guild EXP!' });

    return interaction.reply ? interaction.reply({ embeds: [embed] }) : interaction.channel.send({ embeds: [embed] });
  }
};
